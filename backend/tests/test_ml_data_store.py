import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

os.environ["MONGODB_URI"] = "mongodb://localhost:27017"

from app.ml import data_store, train as train_module


class FakeCursor:
    def __init__(self, rows):
        self.rows = rows

    def sort(self, key, direction):
        self.rows.sort(key=lambda row: row[key], reverse=direction < 0)
        return self

    def skip(self, amount):
        self.rows = self.rows[amount:]
        return self

    def limit(self, amount):
        self.rows = self.rows[:amount]
        return self

    def __iter__(self):
        return iter(self.rows)


class FakeCollection:
    def __init__(self):
        self.documents = {}

    def create_index(self, keys):
        return "source_label"

    def count_documents(self, query):
        return sum(
            all(document.get(key) == value for key, value in query.items())
            for document in self.documents.values()
        )

    def bulk_write(self, operations, ordered=False):
        inserted = 0
        for operation in operations:
            document_id = operation._filter["_id"]
            if document_id not in self.documents:
                self.documents[document_id] = operation._doc["$setOnInsert"]
                inserted += 1
        return type("BulkResult", (), {"upserted_count": inserted})()

    def find(self, query, projection):
        rows = sorted(self.documents.values(), key=lambda row: row["_id"])
        return FakeCursor(rows)


class TrainingDataStoreTests(unittest.TestCase):
    def test_seed_is_idempotent_and_rows_are_pageable(self):
        rows = [
            {"resume_text": f"Candidate résumé example {index}", "job_text": f"Job example {index}", "label": index % 2}
            for index in range(6)
        ]
        collection = FakeCollection()
        with patch.object(data_store, "_bootstrap_rows", return_value=rows):
            first = data_store.ensure_training_data(collection)
            second = data_store.ensure_training_data(collection)

        self.assertEqual(first, {"inserted": 6, "total": 6})
        self.assertEqual(second, {"inserted": 0, "total": 6})
        page = data_store.get_training_examples(skip=4, limit=2, collection=collection)
        self.assertEqual([row["label"] for row in page], [0, 1])
        self.assertEqual(data_store.count_training_examples(collection), 6)

    def test_training_loads_examples_from_store(self):
        examples = [
            {
                "resume_text": f"Developer with {index % 8} years of experience. Skills: Python, FastAPI, SQL, Docker, Git.",
                "job_text": "Backend Developer with 3 years of experience. Required skills: Python, FastAPI, PostgreSQL, Docker, Git.",
                "label": index % 2,
            }
            for index in range(50)
        ]
        with tempfile.TemporaryDirectory() as directory:
            artifact = Path(directory) / "model.joblib"
            with patch.object(train_module, "get_training_examples", return_value=examples) as load_data:
                with patch.object(train_module, "MODEL_PATH", artifact):
                    accuracy = train_module.train()
                    self.assertTrue(artifact.exists())

        self.assertTrue(0 <= accuracy <= 1)
        load_data.assert_called_once_with()


if __name__ == "__main__":
    unittest.main()
