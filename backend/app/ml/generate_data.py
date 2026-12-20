"""Generate synthetic (dummy) résumé/job pairs with a match label -> data/training_data.csv
Run:  python -m app.ml.generate_data
"""
import csv
import random
from pathlib import Path
from .features import compute
from .skills import ROLES

DATA_PATH = Path(__file__).resolve().parents[2] / "data" / "training_data.csv"


def make_pair(rng):
    role = rng.choice(list(ROLES))
    req = rng.sample(ROLES[role], k=min(len(ROLES[role]), rng.randint(4, 7)))
    jy = rng.choice([0, 1, 2, 3, 4, 5])
    job = f"{role}. We are hiring a {role} with {jy} years of experience. Required skills: {', '.join(req)}."

    resume_role = role if rng.random() < 0.7 else rng.choice(list(ROLES))
    coverage = rng.random()
    have = [s for s in req if rng.random() < coverage]
    noise = rng.sample(ROLES[resume_role], k=min(3, len(ROLES[resume_role])))
    skills = sorted(set(have + noise))
    ry = rng.randint(0, 10)
    resume = (f"{resume_role} with {ry} years of experience. Skills: {', '.join(skills)}. "
              f"Built and shipped projects using {', '.join(skills[:3])}.")

    vec, _, _ = compute(resume, job)
    ratio = vec[0]
    exp_ok = 1.0 if jy == 0 else min(1.0, ry / jy)
    label = int(0.65 * ratio + 0.25 * exp_ok + rng.gauss(0, 0.07) >= 0.62)
    return resume, job, label


def generate(n=3000, seed=42):
    rng = random.Random(seed)
    DATA_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(DATA_PATH, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["resume_text", "job_text", "label"])
        for _ in range(n):
            w.writerow(make_pair(rng))
    print(f"Wrote {n} rows to {DATA_PATH}")


if __name__ == "__main__":
    generate()
