from typing import Literal
from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, EmailStr, Field
from ..config import settings
from ..db import db
from ..deps import COOKIE_NAME, current_user
from ..security import create_token, hash_password, verify_password
from ..utils import now, ser

router = APIRouter(prefix="/auth", tags=["auth"])


class RegisterIn(BaseModel):
    name: str = Field(min_length=2)
    email: EmailStr
    password: str = Field(min_length=8)
    role: Literal["job_seeker", "recruiter"]


class LoginIn(BaseModel):
    email: EmailStr
    password: str


def _set_cookie(response: Response, user):
    token = create_token(str(user["_id"]), user["role"])
    response.set_cookie(COOKIE_NAME, token, httponly=True, samesite="lax",
                        secure=settings.cookie_secure, max_age=7 * 24 * 3600)


@router.post("/register")
def register(body: RegisterIn, response: Response):
    email = body.email.lower()
    if db.users.find_one({"email": email}):
        raise HTTPException(status_code=409, detail="An account with this email already exists")
    doc = {
        "name": body.name.strip(), "email": email, "password_hash": hash_password(body.password),
        "role": body.role, "status": "active", "created_at": now(),
        "profile": {"headline": "", "location": "", "skills": [], "bio": "",
                    "resume_text": "", "resume_filename": "", "detected_skills": []},
    }
    doc["_id"] = db.users.insert_one(doc).inserted_id
    _set_cookie(response, doc)
    return ser(doc)


@router.post("/login")
def login(body: LoginIn, response: Response):
    user = db.users.find_one({"email": body.email.lower()})
    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    if user.get("status") != "active":
        raise HTTPException(status_code=403, detail=f"Your account is {user['status']}")
    _set_cookie(response, user)
    return ser(user)


@router.post("/logout")
def logout(response: Response):
    response.delete_cookie(COOKIE_NAME)
    return {"ok": True}


@router.get("/me")
def me(user=Depends(current_user)):
    return ser(user)
