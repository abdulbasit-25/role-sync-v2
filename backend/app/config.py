import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    jooble_api_key = os.getenv("JOOBLE_API_KEY", "")
    mongodb_uri = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
    mongodb_database = os.getenv("MONGODB_DATABASE", "the-rolesync")
    session_secret = os.getenv("SESSION_SECRET", "dev-secret-change-me-please-0123456789")
    admin_email = os.getenv("ADMIN_EMAIL", "")
    admin_password = os.getenv("ADMIN_PASSWORD", "")
    frontend_origin = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
    cookie_secure = os.getenv("COOKIE_SECURE", "false").lower() == "true"
    groq_api_key = os.getenv("GROQ_API_KEY") or os.getenv("GROQ_API_KEy", "")
    groq_model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")


settings = Settings()
