"""Integration tests for the Flask API against PostgreSQL started by Compose."""

import json
import re
import unittest
import uuid

import psycopg

from app import create_app


class ApiIntegrationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = create_app({"TESTING": True})

    def setUp(self):
        test_id = uuid.uuid4().hex[:16]
        self.alice = f"alice_{test_id}"
        self.bob = f"bob_{test_id}"
        self.client = self.app.test_client()
        self.addCleanup(self.delete_test_users)

    def delete_test_users(self):
        with psycopg.connect(self.app.config["DATABASE_URL"]) as connection:
            connection.execute("DELETE FROM users WHERE login IN (%s, %s)", (self.alice, self.bob))

    def guest_headers(self):
        html = self.client.get("/").get_data(as_text=True)
        bootstrap = re.search(r'id="account-bootstrap">(.*?)</script>', html)
        self.assertIsNotNone(bootstrap)
        return self.headers(json.loads(bootstrap[1]))

    def register(self, login=None, password="password-123"):
        return self.client.post(
            "/api/auth/register", json={"login": login or self.alice, "password": password}, headers=self.guest_headers()
        )

    def login(self, login=None, password="password-123"):
        response = self.client.post(
            "/api/auth/login", json={"login": login or self.alice, "password": password}, headers=self.guest_headers()
        )
        self.assertEqual(response.status_code, 200, response.get_json())
        return response.get_json()

    def headers(self, bootstrap):
        return {"X-CSRF-Token": bootstrap["csrfToken"]}

    def create_attempt(self, bootstrap, score=8, note="", run_id=None):
        return self.client.post(
            "/api/attempts",
            json={"runId": run_id or str(uuid.uuid4()), "score": score, "note": note},
            headers=self.headers(bootstrap),
        )

    def test_registration_login_and_validation(self):
        self.assertEqual(self.client.post("/api/auth/register", json={}).status_code, 403)
        self.assertEqual(self.register().status_code, 201)
        self.assertEqual(self.register(self.alice.upper()).status_code, 409)
        self.assertEqual(
            self.client.post("/api/auth/login", json={"login": self.alice, "password": "wrong-pass"}, headers=self.guest_headers()).status_code,
            401,
        )
        self.assertEqual(
            self.client.post("/api/auth/register", json={"login": "ab", "password": "password-123"}, headers=self.guest_headers()).status_code,
            400,
        )
        self.assertEqual(
            self.client.post("/api/auth/register", json={"login": "valid_user", "password": "short"}, headers=self.guest_headers()).status_code,
            400,
        )
        with psycopg.connect(self.app.config["DATABASE_URL"]) as connection:
            row = connection.execute("SELECT password_hash FROM users WHERE login = %s", (self.alice,)).fetchone()
        self.assertTrue(row[0].startswith("scrypt:"))

    def test_crud_best_score_and_csrf(self):
        self.register()
        bootstrap = self.login()
        self.assertIsNone(bootstrap["bestScore"])
        self.assertEqual(self.client.get("/api/attempts").get_json()["attempts"], [])
        self.assertEqual(self.client.post("/api/attempts", json={"runId": str(uuid.uuid4()), "score": 8}).status_code, 403)

        run_id = str(uuid.uuid4())
        created = self.create_attempt(bootstrap, score=8, note="первая попытка", run_id=run_id)
        self.assertEqual(created.status_code, 201, created.get_json())
        self.assertEqual(created.get_json()["bestScore"], 8)
        attempt = created.get_json()["attempts"][0]
        self.assertEqual(attempt["score"], 8)
        self.assertTrue(attempt["createdAt"])

        updated = self.client.patch(
            f"/api/attempts/{attempt['id']}", json={"note": "исправленная заметка"}, headers=self.headers(bootstrap)
        )
        self.assertEqual(updated.status_code, 200, updated.get_json())
        updated_attempt = updated.get_json()["attempts"][0]
        self.assertEqual(updated_attempt["score"], 8)
        self.assertEqual(updated_attempt["createdAt"], attempt["createdAt"])
        self.assertEqual(updated_attempt["note"], "исправленная заметка")
        self.assertEqual(
            self.client.patch(f"/api/attempts/{attempt['id']}", json={"score": 10}, headers=self.headers(bootstrap)).status_code,
            400,
        )
        for invalid_score in (-1, 11, 7.5, True, "8", None):
            with self.subTest(score=invalid_score):
                self.assertEqual(self.create_attempt(bootstrap, score=invalid_score).status_code, 400)
        repeated = self.create_attempt(bootstrap, score=8, run_id=run_id)
        self.assertEqual(repeated.status_code, 200)
        self.assertEqual(repeated.get_json()["attempts"], [updated_attempt])
        self.assertEqual(self.create_attempt(bootstrap, score=9, run_id=run_id).status_code, 409)

        deleted = self.client.delete(f"/api/attempts/{attempt['id']}", headers=self.headers(bootstrap))
        self.assertEqual(deleted.status_code, 200, deleted.get_json())
        self.assertIsNone(deleted.get_json()["bestScore"])

    def test_ownership_and_logout(self):
        self.register(self.alice)
        alice = self.login(self.alice)
        response = self.create_attempt(alice, score=9)
        attempt_id = response.get_json()["attempts"][0]["id"]
        self.client.post("/api/auth/logout", json={}, headers=self.headers(alice))

        self.register(self.bob)
        bob = self.login(self.bob)
        self.assertEqual(self.client.get("/api/attempts").get_json()["attempts"], [])
        self.assertEqual(
            self.client.patch(f"/api/attempts/{attempt_id}", json={"note": "чужая"}, headers=self.headers(bob)).status_code,
            404,
        )
        self.assertEqual(self.client.delete(f"/api/attempts/{attempt_id}", headers=self.headers(bob)).status_code, 404)
        logged_out = self.client.post("/api/auth/logout", json={}, headers=self.headers(bob))
        self.assertEqual(logged_out.status_code, 200)
        self.assertIsNone(logged_out.get_json()["user"])
        self.assertEqual(self.client.get("/api/attempts").status_code, 401)

    def test_page_routes_keep_legacy_previews_and_load_only_needed_scripts(self):
        pages = {
            "/": ("history", "quiz", "script.js", "js/account.js"),
            "/history": ("history", None, None, None),
            "/quiz": (None, "quiz", "js/quiz-data.js", "js/quiz-ui.js"),
        }
        for path, (history_id, quiz_id, first_script, last_script) in pages.items():
            with self.subTest(path=path):
                response = self.client.get(path)
                self.assertEqual(response.status_code, 200)
                self.assertIn("no-store", response.headers["Cache-Control"])
                markup = response.get_data(as_text=True)
                self.assertIn('id="account-bootstrap"', markup)
                self.assertNotIn("{{ account_bootstrap", markup)
                if history_id:
                    self.assertIn(f'id="{history_id}"', markup)
                if quiz_id:
                    self.assertIn(f'id="{quiz_id}"', markup)
                if first_script:
                    self.assertIn(f'src="/{first_script}"', markup)
                if last_script:
                    self.assertIn(f'src="/{last_script}"', markup)

        home = self.client.get("/").get_data(as_text=True)
        self.assertIn('href="/history"', home)
        self.assertIn('href="/quiz"', home)
        self.assertNotIn('src="/js/quiz-data.js"', home)
        self.assertNotIn('src="/js/quiz-ui.js"', home)

        history = self.client.get("/history").get_data(as_text=True)
        self.assertNotIn('src="/script.js"', history)
        self.assertNotIn('src="/js/quiz-data.js"', history)
        self.assertNotIn('src="/js/quiz-ui.js"', history)

        quiz = self.client.get("/quiz").get_data(as_text=True)
        self.assertNotIn('src="/script.js"', quiz)
        self.assertIn('src="/js/result-card.js"', quiz)

        for path in ("/history/", "/quiz/"):
            response = self.client.get(path, follow_redirects=False)
            self.assertEqual(response.status_code, 200)
            self.assertIn("no-store", response.headers["Cache-Control"])
