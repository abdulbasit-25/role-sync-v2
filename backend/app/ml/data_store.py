from datetime import datetime, timezone
from pathlib import Path
from typing import Optional
import pandas as pd
from pymongo import UpdateOne
from ..db import db
from .generate_data import DATA_PATH, generate_records

COLLECTION_NAME = "model_training_data"
SOURCE = "synthetic"
BOOTSTRAP_ID = "synthetic-v1"
DEFAULT_ROWS = 3000
_PROJECTION = {"resume_text": 1, "job_text": 1, "label": 1, "source": 1}


def _collection(collection=None):
    return db[COLLECTION_NAME] if collection is None else collection


def _bootstrap_rows(data_path: Path = DATA_PATH, count: int = DEFAULT_ROWS) -> list:
    if data_path.exists():
        df = pd.read_csv(data_path)
        required = {"resume_text", "job_text", "label"}
        missing = required - set(df.columns)
        if missing:
            raise ValueError(f"Training CSV is missing columns: {', '.join(sorted(missing))}")
        if df.empty:
            raise ValueError("Training CSV contains no examples")
        rows = []
        for item in df[["resume_text", "job_text", "label"]].to_dict("records"):
            if pd.isna(item["resume_text"]) or pd.isna(item["job_text"]) or pd.isna(item["label"]):
                raise ValueError("Training CSV contains an empty field")
            label = int(item["label"])
            if label not in (0, 1):
                raise ValueError("Training labels must be 0 or 1")
            rows.append({
                "resume_text": str(item["resume_text"]),
                "job_text": str(item["job_text"]),
                "label": label,
            })
        return rows

    return [
        {"resume_text": resume, "job_text": job, "label": int(label)}
        for resume, job, label in generate_records(n=count, seed=42)
    ]


def ensure_training_data(collection=None) -> dict:
    target = _collection(collection)
    target.create_index([("source", 1), ("label", 1)])
    rows = _bootstrap_rows()
    existing = target.count_documents({"source": SOURCE})
    inserted = 0

    if existing < len(rows):
        created_at = datetime.now(timezone.utc)
        operations = []
        for index, row in enumerate(rows):
            document = {
                "_id": f"{BOOTSTRAP_ID}-{index:06d}",
                **row,
                "source": SOURCE,
                "created_at": created_at,
            }
            operations.append(UpdateOne(
                {"_id": document["_id"]},
                {"$setOnInsert": document},
                upsert=True,
            ))
        for start in range(0, len(operations), 500):
            result = target.bulk_write(operations[start:start + 500], ordered=False)
            inserted += result.upserted_count

    return {"inserted": inserted, "total": target.count_documents({})}


def count_training_examples(collection=None) -> int:
    return _collection(collection).count_documents({})


def get_training_examples(skip: int = 0, limit: Optional[int] = None, collection=None) -> list:
    cursor = _collection(collection).find({}, _PROJECTION).sort("_id", 1)
    if skip:
        cursor = cursor.skip(skip)
    if limit is not None:
        cursor = cursor.limit(limit)
    return list(cursor)
