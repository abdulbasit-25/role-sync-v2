from typing import Literal
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from ..db import db
from ..deps import require_roles
from ..ml.service import match, model_info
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


@router.get("/model")
def model_overview(user=Depends(admin_only)):
    return model_info()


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
