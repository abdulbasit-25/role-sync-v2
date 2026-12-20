from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .config import settings
from .db import db
from .ml.data_store import ensure_training_data
from .ml.service import _load
from .routers import admin, analyze, applications, auth, jobs, profile
from .security import hash_password
from .utils import now


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        db.users.create_index("email", unique=True)
        db.applications.create_index([("job_id", 1), ("seeker_id", 1)], unique=True)
        if settings.admin_email and settings.admin_password:
            if not db.users.find_one({"email": settings.admin_email.lower()}):
                db.users.insert_one({"name": "Administrator", "email": settings.admin_email.lower(),
                                     "password_hash": hash_password(settings.admin_password),
                                     "role": "admin", "status": "active", "created_at": now()})
                print("Admin account created:", settings.admin_email)
        seed_result = ensure_training_data()
        print("MongoDB connected.")
        print(f"Model training data ready: {seed_result['total']} examples in MongoDB.")
    except Exception as e:
        print("!! MongoDB connection problem:", e)
        print("!! Check MONGODB_URI and that your IP is allowed in Atlas > Network Access.")
    try:
        _load()
    except Exception as e:
        print("!! Matching model could not be loaded:", e)
    yield


app = FastAPI(title="the-rolesync API", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=[settings.frontend_origin],
                   allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

for r in (auth.router, profile.router, jobs.router, applications.router, analyze.router, admin.router):
    app.include_router(r)


@app.get("/health")
def health():
    try:
        db.command("ping")
        return {"ok": True, "db": "connected"}
    except Exception as e:
        return {"ok": False, "db": str(e)}
