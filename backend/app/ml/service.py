import joblib
from .features import compute
from .train import MODEL_PATH, train

_model = None


def _load():
    global _model
    if _model is None:
        if not MODEL_PATH.exists():
            train()
        _model = joblib.load(MODEL_PATH)
    return _model


def match(resume: str, job: str) -> dict:
    vec, matched, missing = compute(resume, job)
    model = _load()
    p = float(model.predict_proba([vec])[0][list(model.classes_).index(1)])
    score = round(p * 100)
    label = "Strong match" if score >= 75 else "Moderate match" if score >= 50 else "Weak match"
    return {
        "score": score,
        "label": label,
        "matched_skills": matched,
        "missing_skills": missing,
        "resume_years": vec[3],
        "job_years": vec[4],
    }
