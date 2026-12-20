import re
from .skills import extract_skills

YEARS = re.compile(r"(\d{1,2})\s*\+?\s*(?:years|yrs|year)", re.I)
FEATURE_NAMES = ["skill_ratio", "matched_count", "missing_count", "resume_years",
                 "job_years", "years_gap", "word_overlap", "resume_skill_count"]


def years(text: str) -> int:
    vals = [int(v) for v in YEARS.findall(text or "")]
    return max(vals) if vals else 0


def words(text: str) -> set:
    return set(re.findall(r"[a-z]{4,}", (text or "").lower()))


def compute(resume: str, job: str):
    rs, js = extract_skills(resume), extract_skills(job)
    matched, missing = sorted(rs & js), sorted(js - rs)
    ratio = len(matched) / len(js) if js else 0.0
    ry, jy = years(resume), years(job)
    rw, jw = words(resume), words(job)
    overlap = len(rw & jw) / len(rw | jw) if (rw | jw) else 0.0
    vec = [ratio, len(matched), len(missing), ry, jy, ry - jy, overlap, len(rs)]
    return vec, matched, missing
