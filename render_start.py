"""Render-only entry point for the temporary university demo."""

import os
import time
from pathlib import Path

import psycopg

from app import create_app


def initialise_database() -> None:
    """Create the original schema once, without replacing rows on restart."""
    schema = Path(__file__).resolve().parent / "db" / "init.sql"
    for attempt in range(6):
        try:
            with psycopg.connect(os.environ["DATABASE_URL"], connect_timeout=5) as conn:
                with conn.cursor() as cur:
                    cur.execute("SELECT pg_advisory_xact_lock(20261225)")
                    cur.execute("SELECT to_regclass('public.users'), to_regclass('public.quiz_attempts')")
                    users, attempts = cur.fetchone()
                    if users is None and attempts is None:
                        cur.execute(schema.read_text(encoding="utf-8"))
                    elif users is None or attempts is None:
                        raise RuntimeError("Incomplete database schema; refusing to modify it.")
            return
        except psycopg.OperationalError:
            if attempt == 5:
                raise
            time.sleep(3)


app = create_app({
    "SESSION_COOKIE_SECURE": True,
    "MAX_CONTENT_LENGTH": 16 * 1024,
})


@app.after_request
def temporary_demo_headers(response):
    response.headers["X-Robots-Tag"] = "noindex, nofollow"
    response.headers.setdefault("X-Frame-Options", "DENY")
    return response


if __name__ == "__main__":
    initialise_database()
    os.execvp("gunicorn", [
        "gunicorn", "--bind", f"0.0.0.0:{os.environ.get('PORT', '10000')}",
        "--workers", "1", "--threads", "2", "--timeout", "90",
        "render_start:app",
    ])
