import io
from typing import List
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from pydantic import BaseModel
from pypdf import PdfReader
from ..db import db
from ..deps import require_roles
from ..ml.skills import extract_skills
from ..utils import ser

router = APIRouter(prefix="/profile", tags=["profile"])
seeker = require_roles("job_seeker")


class ProfileIn(BaseModel):
    headline: str = ""
    location: str = ""
    bio: str = ""
    skills: List[str] = []
    resume_text: str = ""


def _save_resume(user_id, text: str, filename: str):
    db.users.update_one({"_id": user_id}, {"$set": {
        "profile.resume_text": text,
        "profile.resume_filename": filename,
        "profile.detected_skills": sorted(extract_skills(text)),
    }})


@router.get("")
def get_profile(user=Depends(seeker)):
    return ser(user)


@router.put("")
def update_profile(body: ProfileIn, user=Depends(seeker)):
    skills = [s.strip() for s in body.skills if s.strip()]
    update = {"profile.headline": body.headline, "profile.location": body.location,
              "profile.bio": body.bio, "profile.skills": skills}
    if body.resume_text.strip():
        update["profile.resume_text"] = body.resume_text
        update["profile.detected_skills"] = sorted(extract_skills(body.resume_text))
        update["profile.resume_filename"] = user["profile"].get("resume_filename") or "pasted text"
    db.users.update_one({"_id": user["_id"]}, {"$set": update})
    return ser(db.users.find_one({"_id": user["_id"]}))


@router.post("/resume")
async def upload_resume(file: UploadFile = File(...), user=Depends(seeker)):
    data = await file.read()
    name = file.filename or "resume"
    lower = name.lower()
    try:
        if lower.endswith(".pdf"):
            reader = PdfReader(io.BytesIO(data))
            text = "\n".join((p.extract_text() or "") for p in reader.pages)
        elif lower.endswith(".txt"):
            text = data.decode("utf-8", errors="ignore")
        else:
            raise HTTPException(status_code=400, detail="Upload a PDF or TXT file")
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=400, detail="Could not read that file")
    if len(text.strip()) < 30:
        raise HTTPException(status_code=400, detail="No readable text found. Try pasting your résumé instead.")
    _save_resume(user["_id"], text.strip(), name)
    return ser(db.users.find_one({"_id": user["_id"]}))
