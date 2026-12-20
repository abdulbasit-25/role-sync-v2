from typing import Literal
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from ..db import db
from ..deps import can_manage_job, require_roles
from ..utils import oid, ser

router = APIRouter(prefix="/applications", tags=["applications"])


class StatusIn(BaseModel):
    status: Literal["applied", "reviewing", "shortlisted", "interview", "rejected", "hired"]


@router.get("/mine")
def mine(user=Depends(require_roles("job_seeker"))):
    apps = list(db.applications.find({"seeker_id": user["_id"]}).sort("created_at", -1))
    jobs = {j["_id"]: j for j in db.jobs.find({"_id": {"$in": [a["job_id"] for a in apps]}})}
    for a in apps:
        j = jobs.get(a["job_id"], {})
        a["job"] = {"title": j.get("title", "(job removed)"), "company": j.get("company", ""),
                    "location": j.get("location", "")}
    return ser(apps)


@router.patch("/{app_id}/status")
def set_status(app_id: str, body: StatusIn, user=Depends(require_roles("recruiter", "admin"))):
    app = db.applications.find_one({"_id": oid(app_id)})
    job = db.jobs.find_one({"_id": app["job_id"]}) if app else None
    if not app or not job or not can_manage_job(user, job):
        raise HTTPException(status_code=404, detail="Application not found")
    db.applications.update_one({"_id": app["_id"]}, {"$set": {"status": body.status}})
    return {"ok": True, "status": body.status}
