"""Local Flask server for the laboratory version of hyperpop-2021."""

from __future__ import annotations

import hmac
import os
import re
import secrets
import uuid
from datetime import datetime
from pathlib import Path
from typing import Any

import psycopg
from flask import Flask, jsonify, render_template, request, send_from_directory, session
from psycopg.conninfo import make_conninfo
from psycopg.rows import dict_row
from werkzeug.security import check_password_hash, generate_password_hash


ROOT = Path(__file__).resolve().parent
LOGIN_RE = re.compile(r"^[a-z0-9_]{3,32}$")
NOTE_LIMIT = 500


def create_app(config: dict[str, Any] | None = None) -> Flask:
    app = Flask(__name__)
    app.config.from_mapping(
        SECRET_KEY=os.environ.get("FLASK_SECRET_KEY"),
        DATABASE_URL=os.environ.get("DATABASE_URL") or make_conninfo(
            dbname=os.environ.get("POSTGRES_DB", "hyperpop"),
            user=os.environ.get("POSTGRES_USER", "hyperpop"),
            password=os.environ.get("POSTGRES_PASSWORD", ""),
            host=os.environ.get("POSTGRES_HOST", "db"),
        ),
        SESSION_COOKIE_HTTPONLY=True,
        SESSION_COOKIE_SAMESITE="Lax",
        TESTING=False,
    )
    if config:
        app.config.update(config)
    if not app.config["SECRET_KEY"]:
        if app.config["TESTING"]:
            app.config["SECRET_KEY"] = "test-secret-not-for-production"
        else:
            raise RuntimeError("FLASK_SECRET_KEY must be configured.")

    def database_connection():
        return psycopg.connect(app.config["DATABASE_URL"], row_factory=dict_row)

    def csrf_token() -> str:
        token = session.get("csrf_token")
        if not isinstance(token, str):
            token = secrets.token_urlsafe(32)
            session["csrf_token"] = token
        return token

    def current_user_id() -> int | None:
        user_id = session.get("user_id")
        return user_id if isinstance(user_id, int) else None

    def require_user():
        if current_user_id() is None:
            return error("Требуется вход в аккаунт.", 401)
        return None

    def require_csrf():
        expected = session.get("csrf_token")
        received = request.headers.get("X-CSRF-Token", "")
        if not isinstance(expected, str) or not hmac.compare_digest(expected.encode(), received.encode()):
            return error("Недействительный защитный токен.", 403)
        return None

    def error(message: str, status: int):
        return jsonify(error=message), status

    @app.errorhandler(psycopg.Error)
    def database_error(_exception):
        return error("База данных временно недоступна.", 503)

    def json_body() -> dict[str, Any] | None:
        body = request.get_json(silent=True)
        if not isinstance(body, dict):
            return None
        return body

    def normalize_login(value: Any) -> str | None:
        if not isinstance(value, str):
            return None
        login = value.strip().lower()
        return login if LOGIN_RE.fullmatch(login) else None

    def valid_password(value: Any) -> bool:
        return isinstance(value, str) and 8 <= len(value) <= 128

    def valid_note(value: Any) -> str | None:
        if not isinstance(value, str) or "\x00" in value or len(value) > NOTE_LIMIT:
            return None
        return value.strip()

    def best_score(user_id: int) -> int | None:
        with database_connection() as connection, connection.cursor() as cursor:
            cursor.execute("SELECT MAX(score) AS score FROM quiz_attempts WHERE user_id = %s", (user_id,))
            return cursor.fetchone()["score"]

    def bootstrap() -> dict[str, Any]:
        user_id = current_user_id()
        if user_id is None:
            return {"user": None, "csrfToken": csrf_token(), "bestScore": None}
        login = session.get("login")
        return {
            "user": {"login": login} if isinstance(login, str) else None,
            "csrfToken": csrf_token(),
            "bestScore": best_score(user_id),
        }

    def attempts_payload(user_id: int) -> dict[str, Any]:
        with database_connection() as connection, connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT id, score, note, created_at
                FROM quiz_attempts
                WHERE user_id = %s
                ORDER BY created_at DESC, id DESC
                """,
                (user_id,),
            )
            attempts = cursor.fetchall()
        return {
            "attempts": [
                {
                    "id": row["id"],
                    "score": row["score"],
                    "note": row["note"],
                    "createdAt": row["created_at"].isoformat(),
                }
                for row in attempts
            ],
            "bestScore": max((row["score"] for row in attempts), default=None),
        }

    @app.after_request
    def secure_headers(response):
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("Referrer-Policy", "same-origin")
        if request.path in {"/", "/history", "/history/", "/quiz", "/quiz/"} or request.path.startswith("/api/"):
            response.cache_control.no_store = True
        return response

    @app.get("/")
    def index():
        return render_template("index.html", account_bootstrap=bootstrap(), active_page="home")

    @app.get("/history", strict_slashes=False)
    def history():
        return render_template("history.html", account_bootstrap=bootstrap(), active_page="history")

    @app.get("/quiz", strict_slashes=False)
    def quiz():
        return render_template("quiz.html", account_bootstrap=bootstrap(), active_page="quiz")

    @app.get("/healthz")
    def healthcheck():
        try:
            with database_connection() as connection, connection.cursor() as cursor:
                cursor.execute("SELECT 1")
                cursor.fetchone()
        except psycopg.Error:
            return error("База данных недоступна.", 503)
        return jsonify(status="ok")

    @app.get("/assets/<path:filename>")
    def assets(filename: str):
        return send_from_directory(ROOT / "assets", filename)

    @app.get("/js/<path:filename>")
    def javascript(filename: str):
        return send_from_directory(ROOT / "js", filename)

    @app.get("/style.css")
    @app.get("/script.js")
    def public_root_file():
        return send_from_directory(ROOT, request.path.lstrip("/"))

    @app.post("/api/auth/register")
    def register():
        csrf_failure = require_csrf()
        if csrf_failure:
            return csrf_failure
        body = json_body()
        if body is None:
            return error("Ожидается JSON-объект.", 400)
        login = normalize_login(body.get("login"))
        if login is None:
            return error("Логин: от 3 до 32 строчных латинских букв, цифр или _. ", 400)
        if not valid_password(body.get("password")):
            return error("Пароль должен содержать от 8 до 128 символов.", 400)
        try:
            with database_connection() as connection, connection.cursor() as cursor:
                cursor.execute(
                    "INSERT INTO users (login, password_hash) VALUES (%s, %s)",
                    (login, generate_password_hash(body["password"], method="scrypt")),
                )
        except psycopg.errors.UniqueViolation:
            return error("Такой логин уже зарегистрирован.", 409)
        return jsonify(message="Регистрация завершена. Теперь войдите в аккаунт."), 201

    @app.post("/api/auth/login")
    def login():
        csrf_failure = require_csrf()
        if csrf_failure:
            return csrf_failure
        body = json_body()
        if body is None:
            return error("Ожидается JSON-объект.", 400)
        login = normalize_login(body.get("login"))
        password = body.get("password")
        if login is None or not valid_password(password):
            return error("Неверный логин или пароль.", 401)
        with database_connection() as connection, connection.cursor() as cursor:
            cursor.execute("SELECT id, login, password_hash FROM users WHERE login = %s", (login,))
            user = cursor.fetchone()
        if user is None or not check_password_hash(user["password_hash"], password):
            return error("Неверный логин или пароль.", 401)
        session.clear()
        session["user_id"] = user["id"]
        session["login"] = user["login"]
        return jsonify(bootstrap())

    @app.post("/api/auth/logout")
    def logout():
        csrf_failure = require_csrf()
        if csrf_failure:
            return csrf_failure
        session.clear()
        return jsonify(bootstrap())

    @app.route("/api/attempts", methods=["GET", "POST"])
    def attempts():
        auth_failure = require_user()
        if auth_failure:
            return auth_failure
        user_id = current_user_id()
        assert user_id is not None
        if request.method == "GET":
            return jsonify(attempts_payload(user_id))
        csrf_failure = require_csrf()
        if csrf_failure:
            return csrf_failure
        body = json_body()
        if body is None:
            return error("Ожидается JSON-объект.", 400)
        run_id = body.get("runId")
        score = body.get("score")
        note = valid_note(body.get("note", ""))
        try:
            run_uuid = uuid.UUID(run_id) if isinstance(run_id, str) else None
        except ValueError:
            run_uuid = None
        if run_uuid is None or type(score) is not int or not 0 <= score <= 10 or note is None:
            return error("Нужны UUID прохождения и целый балл от 0 до 10.", 400)
        with database_connection() as connection, connection.cursor() as cursor:
            cursor.execute(
                """
                INSERT INTO quiz_attempts (user_id, run_id, score, note)
                VALUES (%s, %s, %s, %s)
                ON CONFLICT (user_id, run_id) DO NOTHING
                RETURNING id
                """,
                (user_id, run_uuid, score, note),
            )
            inserted = cursor.fetchone()
            if inserted is None:
                cursor.execute(
                    "SELECT score FROM quiz_attempts WHERE user_id = %s AND run_id = %s",
                    (user_id, run_uuid),
                )
                existing = cursor.fetchone()
                if existing is None or existing["score"] != score:
                    return error("Этот идентификатор уже связан с другим результатом.", 409)
        return jsonify(attempts_payload(user_id)), 201 if inserted else 200

    @app.route("/api/attempts/<int:attempt_id>", methods=["PATCH", "DELETE"])
    def attempt(attempt_id: int):
        auth_failure = require_user()
        if auth_failure:
            return auth_failure
        csrf_failure = require_csrf()
        if csrf_failure:
            return csrf_failure
        if not 1 <= attempt_id <= 2**63 - 1:
            return error("Попытка не найдена.", 404)
        user_id = current_user_id()
        assert user_id is not None
        if request.method == "PATCH":
            body = json_body()
            if body is None or set(body) != {"note"}:
                return error("Можно изменить только заметку.", 400)
            note = valid_note(body["note"])
            if note is None:
                return error("Заметка не должна содержать NUL и длиннее 500 символов.", 400)
            with database_connection() as connection, connection.cursor() as cursor:
                cursor.execute(
                    "UPDATE quiz_attempts SET note = %s WHERE id = %s AND user_id = %s RETURNING id",
                    (note, attempt_id, user_id),
                )
                if cursor.fetchone() is None:
                    return error("Попытка не найдена.", 404)
        else:
            with database_connection() as connection, connection.cursor() as cursor:
                cursor.execute(
                    "DELETE FROM quiz_attempts WHERE id = %s AND user_id = %s RETURNING id",
                    (attempt_id, user_id),
                )
                if cursor.fetchone() is None:
                    return error("Попытка не найдена.", 404)
        return jsonify(attempts_payload(user_id))

    return app


if __name__ == "__main__":
    create_app().run(host="0.0.0.0", port=8000)
