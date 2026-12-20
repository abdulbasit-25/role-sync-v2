from typing import Optional
from bson import ObjectId
from fastapi import Cookie, Depends, HTTPException
from .db import db
from .security import decode_token

COOKIE_NAME = "rs_session"


def current_user(rs_session: Optional[str] = Cookie(default=None)):
    if not rs_session:
        raise HTTPException(status_code=401, detail="Not signed in")
    data = decode_token(rs_session)
    if not data:
        raise HTTPException(status_code=401, detail="Session expired, please sign in again")
    user = db.users.find_one({"_id": ObjectId(data["sub"])})
    if not user:
        raise HTTPException(status_code=401, detail="Account not found")
    if user.get("status", "active") != "active":
        raise HTTPException(status_code=403, detail=f"Your account is {user['status']}")
    return user


def require_roles(*roles):
    def dep(user=Depends(current_user)):
        if user["role"] not in roles:
            raise HTTPException(status_code=403, detail="You don't have access to this")
        return user

    return dep


def can_manage_job(user, job) -> bool:
    return user["role"] == "admin" or job.get("recruiter_id") == user["_id"]
