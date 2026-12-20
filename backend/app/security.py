import time
import bcrypt
import jwt
from .config import settings

TOKEN_TTL = 7 * 24 * 3600


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(password: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode(), hashed.encode())
    except Exception:
        return False


def create_token(user_id: str, role: str) -> str:
    payload = {"sub": user_id, "role": role, "exp": int(time.time()) + TOKEN_TTL}
    return jwt.encode(payload, settings.session_secret, algorithm="HS256")


def decode_token(token: str):
    try:
        return jwt.decode(token, settings.session_secret, algorithms=["HS256"])
    except Exception:
        return None
