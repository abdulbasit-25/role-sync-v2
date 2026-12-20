import re
from typing import List, Literal, Optional
import httpx
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from ..config import settings
from ..db import db
from ..deps import can_manage_job, current_user, require_roles
from ..ml.service import match
from ..ml.skills import extract_skills
from ..utils import job_text, now, oid, ser

router = APIRouter(tags=["jobs"])


class JobIn(BaseModel):
    title: str = Field(min_length=2)
    company: str = Field(min_length=1)
    location: str = ""
    description: str = Field(min_length=20)
    skills: List[str] = []
    employment_type: str = "Full-time"
    work_mode: str = "On-site"
    min_experience: int = Field(default=0, ge=0, le=40)


class StatusIn(BaseModel):
    status: Literal["open", "closed", "suspended"]


class ApplyIn(BaseModel):
    cover_note: str = ""


def _clean_skills(body: JobIn):
    skills = [s.strip().lower() for s in body.skills if s.strip()]
    return skills or sorted(extract_skills(body.description))


@router.get("/jobs")
def list_jobs(q: str = "", user=Depends(current_user)):
    query = {"status": "open"}
    if q:
        rx = {"$regex": re.escape(q), "$options": "i"}
        query["$or"] = [{"title": rx}, {"company": rx}]
    jobs = list(db.jobs.find(query).sort("created_at", -1).limit(100))
    if user["role"] == "job_seeker":
        applied = {a["job_id"] for a in db.applications.find({"seeker_id": user["_id"]}, {"job_id": 1})}
        for j in jobs:
            j["applied"] = j["_id"] in applied
    return ser(jobs)


@router.get("/jobs/mine")
def my_jobs(user=Depends(require_roles("recruiter"))):
    jobs = list(db.jobs.find({"recruiter_id": user["_id"]}).sort("created_at", -1))
    for j in jobs:
        j["applicant_count"] = db.applications.count_documents({"job_id": j["_id"]})
    return ser(jobs)


@router.get("/jobs/discover")
def discover(q: str, location: str = "", page: int = 1, user=Depends(require_roles("job_seeker"))):
    if not settings.jooble_api_key:
        raise HTTPException(status_code=503, detail="JOOBLE_API_KEY is not configured on the server")
    try:
        r = httpx.post(f"https://jooble.org/api/{settings.jooble_api_key}",
                       json={"keywords": q, "location": location, "page": str(page)}, timeout=30)
    except httpx.HTTPError as e:
        raise HTTPException(status_code=502, detail=f"Could not reach Jooble: {e}")
    if r.status_code == 401:
        raise HTTPException(
            status_code=502,
            detail="Jooble rejected the configured API key. Set JOOBLE_API_KEY to an active Jooble API key.",
        )
    if r.status_code == 403:
        raise HTTPException(
            status_code=502,
            detail=(
                "Jooble denied this request (HTTP 403). Check that the configured key is enabled for API access "
                "and ask Jooble support whether requests from this server are allowed."
            ),
        )
    if r.status_code != 200:
        detail = f"Jooble returned HTTP {r.status_code}"
        try:
            error = r.json()
        except ValueError:
            error = None
        if isinstance(error, dict):
            message = error.get("message")
            if not message and isinstance(error.get("error"), dict):
                message = error["error"].get("message")
            if isinstance(message, str) and message:
                detail += f": {message[:200]}"
        raise HTTPException(status_code=502, detail=detail)
    try:
        data = r.json()
    except ValueError:
        raise HTTPException(status_code=502, detail="Jooble returned an invalid response")
    jobs = data.get("jobs") if isinstance(data, dict) else None
    if not isinstance(jobs, list):
        raise HTTPException(status_code=502, detail="Jooble response did not contain a jobs list")
    out = []
    for j in jobs:
        out.append({
            "id": str(j.get("id", "")), "title": re.sub(r"<[^>]+>", "", j.get("title", "")),
            "company": j.get("company", ""), "location": j.get("location", ""),
            "snippet": re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", j.get("snippet", ""))).strip(),
            "salary": j.get("salary", ""), "type": j.get("type", ""),
            "link": j.get("link", ""), "updated": j.get("updated", ""), "source": j.get("source", ""),
        })
    return out


@router.get("/jobs/{job_id}")
def get_job(job_id: str, user=Depends(current_user)):
    job = db.jobs.find_one({"_id": oid(job_id)})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return ser(job)


@router.post("/jobs")
def create_job(body: JobIn, user=Depends(require_roles("recruiter"))):
    doc = body.model_dump()
    doc["skills"] = _clean_skills(body)
    doc.update({"recruiter_id": user["_id"], "recruiter_name": user["name"],
                "status": "open", "created_at": now()})
    doc["_id"] = db.jobs.insert_one(doc).inserted_id
    return ser(doc)


@router.put("/jobs/{job_id}")
def update_job(job_id: str, body: JobIn, user=Depends(require_roles("recruiter", "admin"))):
    job = db.jobs.find_one({"_id": oid(job_id)})
    if not job or not can_manage_job(user, job):
        raise HTTPException(status_code=404, detail="Job not found")
    data = body.model_dump()
    data["skills"] = _clean_skills(body)
    db.jobs.update_one({"_id": job["_id"]}, {"$set": data})
    return ser(db.jobs.find_one({"_id": job["_id"]}))


@router.patch("/jobs/{job_id}/status")
def set_job_status(job_id: str, body: StatusIn, user=Depends(require_roles("recruiter", "admin"))):
    job = db.jobs.find_one({"_id": oid(job_id)})
    if not job or not can_manage_job(user, job):
        raise HTTPException(status_code=404, detail="Job not found")
    if user["role"] != "admin" and (body.status == "suspended" or job["status"] == "suspended"):
        raise HTTPException(status_code=403, detail="Only an admin can suspend or restore this job")
    db.jobs.update_one({"_id": job["_id"]}, {"$set": {"status": body.status}})
    return {"ok": True, "status": body.status}


@router.delete("/jobs/{job_id}")
def delete_job(job_id: str, user=Depends(require_roles("recruiter", "admin"))):
    job = db.jobs.find_one({"_id": oid(job_id)})
    if not job or not can_manage_job(user, job):
        raise HTTPException(status_code=404, detail="Job not found")
    db.applications.delete_many({"job_id": job["_id"]})
    db.jobs.delete_one({"_id": job["_id"]})
    return {"ok": True}


@router.post("/jobs/{job_id}/apply")
def apply(job_id: str, body: ApplyIn = ApplyIn(), user=Depends(require_roles("job_seeker"))):
    job = db.jobs.find_one({"_id": oid(job_id)})
    if not job or job["status"] != "open":
        raise HTTPException(status_code=404, detail="This job is not open for applications")
    resume = (user.get("profile") or {}).get("resume_text", "")
    if len(resume.strip()) < 50:
        raise HTTPException(status_code=400, detail="Add your résumé to your profile before applying")
    if db.applications.find_one({"job_id": job["_id"], "seeker_id": user["_id"]}):
        raise HTTPException(status_code=409, detail="You already applied to this job")
    result = match(resume, job_text(job))
    doc = {"job_id": job["_id"], "seeker_id": user["_id"], "status": "applied",
           "cover_note": body.cover_note, "score": result["score"], "label": result["label"],
           "matched_skills": result["matched_skills"], "missing_skills": result["missing_skills"],
           "created_at": now()}
    doc["_id"] = db.applications.insert_one(doc).inserted_id
    return ser(doc)


@router.get("/jobs/{job_id}/applicants")
def applicants(job_id: str, user=Depends(require_roles("recruiter", "admin"))):
    job = db.jobs.find_one({"_id": oid(job_id)})
    if not job or not can_manage_job(user, job):
        raise HTTPException(status_code=404, detail="Job not found")
    apps = list(db.applications.find({"job_id": job["_id"]}).sort("score", -1))
    users = {u["_id"]: u for u in db.users.find({"_id": {"$in": [a["seeker_id"] for a in apps]}})}
    for a in apps:
        u = users.get(a["seeker_id"], {})
        p = u.get("profile", {})
        a["applicant"] = {"name": u.get("name", "Unknown"), "email": u.get("email", ""),
                          "status": u.get("status", ""), "headline": p.get("headline", ""),
                          "skills": p.get("skills", []), "resume_text": p.get("resume_text", "")}
    return ser(apps)
