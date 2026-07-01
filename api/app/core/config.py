"""
Application configuration, loaded from environment variables / .env file.
"""
from functools import lru_cache
from pathlib import Path
from typing import List

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

# Resolve .env relative to this file so it's always found regardless of cwd.
_ENV_FILE = Path(__file__).resolve().parent.parent.parent / ".env"


class Settings(BaseSettings):
    """Strongly-typed application settings."""

    model_config = SettingsConfigDict(
        env_file=str(_ENV_FILE),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    GROQ_API_KEY: str
    OPENROUTER_API_KEY: str
    ALLOWED_ORIGINS: str = "http://localhost:5173"
    GROQ_MODEL: str = "llama3-8b-8192"
    OPENROUTER_MODEL: str = "nvidia/llama-nemotron-rerank-vl-1b-v2"
    MAX_INPUT_CHARS: int = 20000
    MIN_INPUT_CHARS: int = 20
    RATE_LIMIT: str = "10/minute"
    ENVIRONMENT: str = "development"

    @property
    def allowed_origins_list(self) -> List[str]:
        origins = [o.strip() for o in self.ALLOWED_ORIGINS.split(",") if o.strip()]
        # In development always allow all localhost ports so Vite port fallback never breaks CORS.
        if self.ENVIRONMENT == "development":
            for port in range(5173, 5180):
                origin = f"http://localhost:{port}"
                if origin not in origins:
                    origins.append(origin)
        return origins

    @field_validator("GROQ_API_KEY")
    @classmethod
    def _validate_groq_api_key(cls, value: str) -> str:
        if not value:
            raise ValueError("GROQ_API_KEY is missing.")
        return value

    @field_validator("OPENROUTER_API_KEY")
    @classmethod
    def _validate_openrouter_api_key(cls, value: str) -> str:
        if not value:
            raise ValueError("OPENROUTER_API_KEY is missing.")
        return value


@lru_cache
def get_settings() -> Settings:
    """Cached settings singleton so we don't re-parse env vars on every request."""
    return Settings()
