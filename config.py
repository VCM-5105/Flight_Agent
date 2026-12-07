import os
from dotenv import load_dotenv

load_dotenv(override=True)


def _require_env(name: str) -> str:
    value = os.getenv(name)
    if not value or not value.strip():
        raise RuntimeError(f"Missing required environment variable: {name}")
    return value.strip()


API_HOST = _require_env("API_HOST")
API_PORT = int(_require_env("API_PORT"))
API_PLAN_ENDPOINT = _require_env("API_PLAN_ENDPOINT")
CORS_ORIGINS = [
    origin.strip()
    for origin in _require_env("CORS_ORIGINS").split(",")
    if origin.strip()
]
