from datetime import datetime, time, timedelta, timezone
from typing import Literal
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from ..db import db
from ..deps import require_roles
from ..ml.data_store import count_training_examples, ensure_training_data, get_training_examples
from ..ml.service import match, model_info, retrain_model
from ..utils import oid, ser

router = APIRouter(prefix="/admin", tags=["admin"])
admin_only = require_roles("admin")


class UserStatusIn(BaseModel):
    status: Literal["active", "suspended", "banned"]


class ModelTestIn(BaseModel):
    resume_text: str = Field(min_length=20, max_length=10000)
    job_description: str = Field(min_length=20, max_length=10000)


@router.get("/stats")
def stats(user=Depends(admin_only)):
    return {
        "users": db.users.count_documents({}),
        "job_seekers": db.users.count_documents({"role": "job_seeker"}),
        "recruiters": db.users.count_documents({"role": "recruiter"}),
        "suspended_users": db.users.count_documents({"status": {"$ne": "active"}}),
        "jobs": db.jobs.count_documents({}),
        "open_jobs": db.jobs.count_documents({"status": "open"}),
        "applications": db.applications.count_documents({}),
    }


@router.get("/analytics")
def analytics(user=Depends(admin_only)):
    now = datetime.now(timezone.utc)
    start_date = now.date() - timedelta(days=29)
    start_at = datetime.combine(start_date, time.min, tzinfo=timezone.utc)
    applications = db.applications.count_documents({})
    jobs = db.jobs.count_documents({})

    application_status_counts = {
        row["_id"]: row["count"]
        for row in db.applications.aggregate([
            {"$group": {"_id": {"$ifNull": ["$status", "applied"]}, "count": {"$sum": 1}}},
        ])
    }
    job_status_counts = {
        row["_id"]: row["count"]
        for row in db.jobs.aggregate([
            {"$group": {"_id": {"$ifNull": ["$status", "open"]}, "count": {"$sum": 1}}},
        ])
    }

    application_activity = {
        row["_id"]: row["count"]
        for row in db.applications.aggregate([
            {"$match": {"created_at": {"$gte": start_at, "$lte": now}}},
            {"$group": {
                "_id": {
                    "$dateToString": {
                        "format": "%Y-%m-%d",
                        "date": "$created_at",
                        "timezone": "UTC",
                    },
                },
                "count": {"$sum": 1},
            }},
            {"$sort": {"_id": 1}},
        ])
    }
    job_activity = {
        row["_id"]: row["count"]
        for row in db.jobs.aggregate([
            {"$match": {"created_at": {"$gte": start_at, "$lte": now}}},
            {"$group": {
                "_id": {
                    "$dateToString": {
                        "format": "%Y-%m-%d",
                        "date": "$created_at",
                        "timezone": "UTC",
                    },
                },
                "count": {"$sum": 1},
            }},
            {"$sort": {"_id": 1}},
        ])
    }

    top_application_groups = list(db.applications.aggregate([
        {"$group": {"_id": "$job_id", "applications": {"$sum": 1}}},
        {"$sort": {"applications": -1}},
        {"$limit": 8},
    ]))
    top_job_ids = [row["_id"] for row in top_application_groups]
    top_job_documents = {
        job["_id"]: job
        for job in db.jobs.find(
            {"_id": {"$in": top_job_ids}},
            {"title": 1, "company": 1},
        )
    } if top_job_ids else {}

    application_statuses = ["applied", "reviewing", "shortlisted", "interview", "rejected", "hired"]
    job_statuses = ["open", "closed", "suspended"]
    application_statuses.extend(sorted(set(application_status_counts) - set(application_statuses)))
    job_statuses.extend(sorted(set(job_status_counts) - set(job_statuses)))

    return {
        "summary": {
            "users": db.users.count_documents({}),
            "job_seekers": db.users.count_documents({"role": "job_seeker"}),
            "recruiters": db.users.count_documents({"role": "recruiter"}),
            "jobs": jobs,
            "open_jobs": db.jobs.count_documents({"status": "open"}),
            "applications": applications,
            "unique_applicants": len(db.applications.distinct("seeker_id")),
            "average_applications_per_job": round(applications / jobs, 1) if jobs else 0,
        },
        "applications_by_status": [
            {"status": status, "count": application_status_counts.get(status, 0)}
            for status in application_statuses
        ],
        "jobs_by_status": [
            {"status": status, "count": job_status_counts.get(status, 0)}
            for status in job_statuses
        ],
        "daily_activity": [
            {
                "date": (start_date + timedelta(days=day)).isoformat(),
                "applications": application_activity.get(
                    (start_date + timedelta(days=day)).isoformat(), 0
                ),
                "jobs": job_activity.get((start_date + timedelta(days=day)).isoformat(), 0),
            }
            for day in range(30)
        ],
        "top_jobs": [
            {
                "id": str(row["_id"]),
                "title": top_job_documents.get(row["_id"], {}).get("title", "Removed job"),
                "company": top_job_documents.get(row["_id"], {}).get("company", ""),
                "applications": row["applications"],
            }
            for row in top_application_groups
        ],
    }


@router.get("/model")
def model_overview(user=Depends(admin_only)):
    return model_info()


@router.get("/model/training-data")
def model_training_data(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=5, ge=1, le=50),
    user=Depends(admin_only),
):
    total = count_training_examples()
    rows = get_training_examples(skip=(page - 1) * page_size, limit=page_size)
    return {
        "items": [
            {
                "id": str(row["_id"]),
                "resume_text": row["resume_text"],
                "job_text": row["job_text"],
                "label": int(row["label"]),
                "source": row.get("source", "database"),
            }
            for row in rows
        ],
        "total": total,
        "page": page,
        "page_size": page_size,
    }


@router.post("/model/training-data/seed")
def seed_model_training_data(user=Depends(admin_only)):
    return ensure_training_data()


@router.post("/model/retrain")
def retrain_admin_model(user=Depends(admin_only)):
    return retrain_model()


@router.post("/model/test")
def test_model(body: ModelTestIn, user=Depends(admin_only)):
    return match(body.resume_text, body.job_description)


@router.get("/users")
def users(role: str = "", user=Depends(admin_only)):
    query = {"role": role} if role else {}
    return ser(list(db.users.find(query, {"profile.resume_text": 0}).sort("created_at", -1)))


@router.patch("/users/{user_id}/status")
def set_user_status(user_id: str, body: UserStatusIn, user=Depends(admin_only)):
    target = db.users.find_one({"_id": oid(user_id)})
    if not target:
        raise HTTPException(status_code=404, detail="User not found")
    if target["role"] == "admin":
        raise HTTPException(status_code=400, detail="Admin accounts can't be changed here")
    db.users.update_one({"_id": target["_id"]}, {"$set": {"status": body.status}})
    return {"ok": True, "status": body.status}


@router.get("/jobs")
def all_jobs(user=Depends(admin_only)):
    jobs = list(db.jobs.find({}).sort("created_at", -1))
    for j in jobs:
        j["applicant_count"] = db.applications.count_documents({"job_id": j["_id"]})
    return ser(jobs)
