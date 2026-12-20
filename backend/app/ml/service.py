from datetime import datetime, timezone
import joblib
from sklearn.metrics import accuracy_score, confusion_matrix, f1_score, precision_score, recall_score
from sklearn.model_selection import train_test_split
from .data_store import get_training_examples
from .features import FEATURE_NAMES, compute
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


def model_info() -> dict:
    model = _load()
    artifact = MODEL_PATH.stat()
    rows = get_training_examples()
    labels = [int(row["label"]) for row in rows]
    info = {
        "available": True,
        "algorithm": type(model).__name__,
        "trained_at": datetime.fromtimestamp(artifact.st_mtime, timezone.utc).isoformat(),
        "artifact_size_bytes": artifact.st_size,
        "parameters": {
            name: model.get_params().get(name)
            for name in ("n_estimators", "max_depth", "criterion", "random_state")
        },
        "features": [
            {"name": name, "importance": float(importance)}
            for name, importance in zip(FEATURE_NAMES, getattr(model, "feature_importances_", []))
        ],
        "training_data": {
            "rows": len(rows),
            "matches": labels.count(1),
            "non_matches": labels.count(0),
        },
        "evaluation": None,
    }

    if rows and set(labels) == {0, 1}:
        vectors = [compute(row["resume_text"], row["job_text"])[0] for row in rows]
        _, x_test, _, y_test = train_test_split(
            vectors, labels, test_size=0.2, random_state=42, stratify=labels
        )
        predictions = model.predict(x_test)
        tn, fp, fn, tp = confusion_matrix(y_test, predictions, labels=[0, 1]).ravel()
        info["training_data"] = {
            "rows": len(rows),
            "matches": labels.count(1),
            "non_matches": labels.count(0),
        }
        info["evaluation"] = {
            "samples": len(y_test),
            "accuracy": float(accuracy_score(y_test, predictions)),
            "precision": float(precision_score(y_test, predictions, zero_division=0)),
            "recall": float(recall_score(y_test, predictions, zero_division=0)),
            "f1": float(f1_score(y_test, predictions, zero_division=0)),
            "confusion_matrix": {
                "true_negative": int(tn),
                "false_positive": int(fp),
                "false_negative": int(fn),
                "true_positive": int(tp),
            },
        }
    return info


def retrain_model() -> dict:
    accuracy = train()
    global _model
    _model = joblib.load(MODEL_PATH)
    return {"accuracy": float(accuracy), "model": model_info()}
