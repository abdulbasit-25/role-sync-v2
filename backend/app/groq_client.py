import json
import httpx
from fastapi import HTTPException
from .config import settings

URL = "https://api.groq.com/openai/v1/chat/completions"


def groq_json(system: str, user: str) -> dict:
    if not settings.groq_api_key:
        raise HTTPException(status_code=503, detail="GROQ_API_KEY is not configured on the server")
    try:
        r = httpx.post(
            URL,
            headers={"Authorization": f"Bearer {settings.groq_api_key}"},
            json={
                "model": settings.groq_model,
                "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}],
                "response_format": {"type": "json_object"},
                "temperature": 0.4,
            },
            timeout=60,
        )
    except httpx.HTTPError as e:
        raise HTTPException(status_code=502, detail=f"Could not reach Groq: {e}")
    if r.status_code != 200:
        raise HTTPException(status_code=502, detail=f"Groq error {r.status_code}: {r.text[:200]}")
    try:
        return json.loads(r.json()["choices"][0]["message"]["content"])
    except Exception:
        raise HTTPException(status_code=502, detail="Groq returned an unreadable response")
