import os
import unittest
from types import SimpleNamespace
from unittest.mock import patch

from bson import ObjectId
from fastapi import HTTPException

os.environ["MONGODB_URI"] = "mongodb://localhost:27017"

from app.routers import analyze


class ApplicationAnalysisTests(unittest.TestCase):
    def setUp(self):
        self.app_id = ObjectId()
        self.job_id = ObjectId()
        self.seeker_id = ObjectId()
        self.recruiter_id = ObjectId()
        self.resume = "Experienced analyst with SQL, Python, reporting, and dashboard experience. " * 2
        self.application = {
            "_id": self.app_id,
            "job_id": self.job_id,
            "seeker_id": self.seeker_id,
        }
        self.job = {
            "_id": self.job_id,
            "recruiter_id": self.recruiter_id,
            "title": "Data analyst",
            "description": "Build reports and analyze business data using SQL.",
            "skills": ["SQL"],
            "min_experience": 2,
        }
        self.candidate = {"profile": {"resume_text": self.resume}}
        self.database = SimpleNamespace(
            applications=SimpleNamespace(find_one=lambda query: self.application),
            jobs=SimpleNamespace(find_one=lambda query: self.job),
            users=SimpleNamespace(find_one=lambda query: self.candidate),
        )
        self.recruiter = {"_id": self.recruiter_id, "role": "recruiter"}

    def test_local_analysis_uses_application_resume_and_job(self):
        expected = {"score": 82, "label": "Strong match"}
        with patch.object(analyze, "db", self.database):
            with patch.object(analyze, "match", return_value=expected) as local_match:
                result = analyze.analyze_application_match(str(self.app_id), self.recruiter)

        self.assertEqual(result, expected)
        local_match.assert_called_once_with(self.resume, analyze.job_text(self.job))

    def test_recruiter_cannot_analyze_another_recruiters_application(self):
        self.job["recruiter_id"] = ObjectId()
        with patch.object(analyze, "db", self.database):
            with self.assertRaises(HTTPException) as raised:
                analyze._application_context(str(self.app_id), self.recruiter)

        self.assertEqual(raised.exception.status_code, 404)

    def test_analysis_requires_a_candidate_resume(self):
        self.candidate = {"profile": {"resume_text": ""}}
        with patch.object(analyze, "db", self.database):
            with self.assertRaises(HTTPException) as raised:
                analyze._application_context(str(self.app_id), self.recruiter)

        self.assertEqual(raised.exception.status_code, 400)

    def test_groq_analysis_uses_role_without_local_model_dependency(self):
        with patch.object(analyze, "db", self.database):
            with patch.object(analyze, "match") as local_match:
                with patch.object(analyze, "groq_json", return_value={"summary": "Good fit"}) as groq:
                    result = analyze.improve_application(str(self.app_id), self.recruiter)

        self.assertEqual(result, {"summary": "Good fit"})
        system, prompt = groq.call_args.args
        self.assertIn("untrusted data", system)
        self.assertIn("TARGET ROLE: Data analyst", prompt)
        self.assertIn("JOB DESCRIPTION:", prompt)
        local_match.assert_not_called()


if __name__ == "__main__":
    unittest.main()
