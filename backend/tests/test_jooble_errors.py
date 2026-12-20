import os
import unittest
from unittest.mock import patch

from fastapi import HTTPException

os.environ["MONGODB_URI"] = "mongodb://localhost:27017"

from app.routers import jobs


class FakeResponse:
    def __init__(self, status_code, body):
        self.status_code = status_code
        self.body = body

    def json(self):
        raise ValueError("not JSON")


class JoobleErrorTests(unittest.TestCase):
    def test_forbidden_html_is_replaced_with_actionable_message(self):
        response = FakeResponse(403, "<html><title>Error 403</title></html>")
        with patch.object(jobs.settings, "jooble_api_key", "test-key"):
            with patch.object(jobs.httpx, "post", return_value=response):
                with self.assertRaises(HTTPException) as raised:
                    jobs.discover("analyst", "", 1, {"role": "job_seeker"})

        self.assertEqual(raised.exception.status_code, 502)
        self.assertIn("Jooble denied this request", raised.exception.detail)
        self.assertIn("enabled for API access", raised.exception.detail)
        self.assertNotIn("<html", raised.exception.detail)

    def test_unauthorized_response_identifies_invalid_key_configuration(self):
        response = FakeResponse(401, "<html>Unauthorized</html>")
        with patch.object(jobs.settings, "jooble_api_key", "test-key"):
            with patch.object(jobs.httpx, "post", return_value=response):
                with self.assertRaises(HTTPException) as raised:
                    jobs.discover("analyst", "", 1, {"role": "job_seeker"})

        self.assertIn("rejected the configured API key", raised.exception.detail)
        self.assertNotIn("<html", raised.exception.detail)


if __name__ == "__main__":
    unittest.main()
