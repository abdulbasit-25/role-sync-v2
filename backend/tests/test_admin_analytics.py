import os
import unittest
from datetime import datetime, timezone
from types import SimpleNamespace
from unittest.mock import Mock, patch

from bson import ObjectId

os.environ["MONGODB_URI"] = "mongodb://localhost:27017"

from app.routers import admin


class AdminAnalyticsTests(unittest.TestCase):
    def test_analytics_returns_totals_trends_statuses_and_top_jobs(self):
        today = datetime.now(timezone.utc).date().isoformat()
        job_id = ObjectId()
        applications = SimpleNamespace(
            count_documents=lambda query: 3,
            distinct=lambda field: [ObjectId(), ObjectId()],
            aggregate=Mock(side_effect=[
                [{"_id": "applied", "count": 3}],
                [{"_id": today, "count": 3}],
                [{"_id": job_id, "applications": 3}],
            ]),
        )
        jobs = SimpleNamespace(
            count_documents=lambda query: 4 if query == {"status": "open"} else 5,
            aggregate=Mock(side_effect=[
                [{"_id": "open", "count": 4}, {"_id": "closed", "count": 1}],
                [{"_id": today, "count": 1}],
            ]),
            find=lambda query, projection: [
                {"_id": job_id, "title": "Data analyst", "company": "Northstar"},
            ],
        )
        users = SimpleNamespace(
            count_documents=lambda query: {
                "{}": 12,
                "{'role': 'job_seeker'}": 8,
                "{'role': 'recruiter'}": 3,
            }[str(query)],
        )

        with patch.object(admin, "db", SimpleNamespace(
            applications=applications,
            jobs=jobs,
            users=users,
        )):
            result = admin.analytics({"role": "admin"})

        self.assertEqual(result["summary"]["applications"], 3)
        self.assertEqual(result["summary"]["jobs"], 5)
        self.assertEqual(result["summary"]["unique_applicants"], 2)
        self.assertEqual(result["summary"]["average_applications_per_job"], 0.6)
        self.assertEqual(len(result["daily_activity"]), 30)
        self.assertEqual(result["daily_activity"][-1], {
            "date": today,
            "applications": 3,
            "jobs": 1,
        })
        self.assertEqual(result["applications_by_status"][0], {
            "status": "applied",
            "count": 3,
        })
        self.assertEqual(result["top_jobs"][0]["title"], "Data analyst")
        self.assertEqual(result["top_jobs"][0]["applications"], 3)


if __name__ == "__main__":
    unittest.main()
