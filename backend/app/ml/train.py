"""Train the local match model.  Run:  python -m app.ml.train"""
from pathlib import Path
import joblib
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
from sklearn.model_selection import train_test_split
from .features import compute
from .generate_data import DATA_PATH, generate

MODEL_PATH = Path(__file__).resolve().parent / "model.joblib"


def train():
    if not DATA_PATH.exists():
        generate()
    df = pd.read_csv(DATA_PATH)
    X = [compute(r, j)[0] for r, j in zip(df["resume_text"], df["job_text"])]
    y = df["label"].tolist()
    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    model = RandomForestClassifier(n_estimators=200, max_depth=8, random_state=42)
    model.fit(X_tr, y_tr)
    acc = accuracy_score(y_te, model.predict(X_te))
    joblib.dump(model, MODEL_PATH)
    print(f"Model trained. Test accuracy: {acc:.3f}. Saved to {MODEL_PATH}")
    return acc


if __name__ == "__main__":
    train()
