from datetime import datetime, timezone
from bson import ObjectId
from fastapi import HTTPException


def now():
    return datetime.now(timezone.utc)


def ser(value):
    """Make Mongo documents JSON-safe: _id -> id, ObjectId -> str, drop password hash."""
    if isinstance(value, ObjectId):
        return str(value)
    if isinstance(value, list):
        return [ser(v) for v in value]
    if isinstance(value, dict):
        out = {}
        for k, v in value.items():
            if k == "password_hash":
                continue
            out["id" if k == "_id" else k] = ser(v)
        return out
    return value


def oid(value: str) -> ObjectId:
    try:
        return ObjectId(value)
    except Exception:
        raise HTTPException(status_code=404, detail="Not found")


def job_text(job: dict) -> str:
    skills = ", ".join(job.get("skills", []))
    return (
        f"{job.get('title', '')}. {job.get('description', '')}. "
        f"Required skills: {skills}. {job.get('min_experience', 0)} years experience."
    )
