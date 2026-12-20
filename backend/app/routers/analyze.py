from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from ..db import db
from ..deps import require_roles
from ..groq_client import groq_json
from ..ml.service import match
from ..utils import job_text, now, oid, ser

router = APIRouter(prefix="/analyze", tags=["analyze"])
seeker = require_roles("job_seeker")


class MatchIn(BaseModel):
    job_id: Optional[str] = None
    job_description: Optional[str] = None


class ImproveIn(BaseModel):
    target_role: str = ""
    job_description: str = ""


def _resume(user) -> str:
    text = (user.get("profile") or {}).get("resume_text", "")
    if len(text.strip()) < 50:
        raise HTTPException(status_code=400, detail="Add your résumé to your profile first")
    return text


@router.post("/match")
def analyze_match(body: MatchIn, user=Depends(seeker)):
    resume = _resume(user)
    if body.job_id:
        job = db.jobs.find_one({"_id": oid(body.job_id)})
        if not job:
            raise HTTPException(status_code=404, detail="Job not found")
        text = job_text(job)
    elif body.job_description and len(body.job_description.strip()) >= 20:
        text = body.job_description
    else:
        raise HTTPException(status_code=400, detail="Provide a job or a job description")
    result = match(resume, text)
    db.analyses.insert_one({"seeker_id": user["_id"], "job_id": oid(body.job_id) if body.job_id else None,
                            "result": result, "created_at": now()})
    return result


SYSTEM = (
    "You are an experienced career coach. Analyse the candidate's résumé and respond ONLY with a JSON object "
    "with these keys: summary (string, 2-3 sentences), strengths (array of strings), skill_gaps (array of strings), "
    "improvements (array of objects with title and detail), roadmap (array of objects with phase, timeframe, "
    "goals (array of strings), resources (array of strings)). Be specific and practical."
)


@router.post("/improve")
def improve(body: ImproveIn, user=Depends(seeker)):
    resume = _resume(user)
    prompt = f"RÉSUMÉ:\n{resume[:6000]}\n\n"
    if body.target_role:
        prompt += f"TARGET ROLE: {body.target_role}\n\n"
    if body.job_description.strip():
        prompt += f"JOB DESCRIPTION:\n{body.job_description[:4000]}\n\n"
        local = match(resume, body.job_description)
        prompt += (f"LOCAL MODEL RESULT: {local['score']}% ({local['label']}). "
                   f"Missing skills: {', '.join(local['missing_skills']) or 'none'}.\n")
    result = groq_json(SYSTEM, prompt)
    db.analyses.insert_one({"seeker_id": user["_id"], "type": "ai_improve", "result": result, "created_at": now()})
    return result


@router.get("/history")
def history(user=Depends(seeker)):
    return ser(list(db.analyses.find({"seeker_id": user["_id"]}).sort("created_at", -1).limit(20)))
