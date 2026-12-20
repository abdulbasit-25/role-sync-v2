"""Train the local match model.  Run:  python -m app.ml.train"""
from pathlib import Path
import joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
from sklearn.model_selection import train_test_split
from .features import compute
from .data_store import get_training_examples

MODEL_PATH = Path(__file__).resolve().parent / "model.joblib"


def train(examples=None):
    rows = get_training_examples() if examples is None else examples
    if len(rows) < 10:
        raise ValueError("At least 10 database training examples are required")

    X = [compute(row["resume_text"], row["job_text"])[0] for row in rows]
    y = [int(row["label"]) for row in rows]
    if set(y) != {0, 1} or min(y.count(0), y.count(1)) < 2:
        raise ValueError("Training data must include at least two examples for each label (0 and 1)")

    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    model = RandomForestClassifier(n_estimators=200, max_depth=8, random_state=42)
    model.fit(X_tr, y_tr)
    acc = accuracy_score(y_te, model.predict(X_te))
    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, MODEL_PATH)
    print(f"Model trained from {len(rows)} MongoDB examples. Test accuracy: {acc:.3f}. Saved to {MODEL_PATH}")
    return acc


if __name__ == "__main__":
    train()
