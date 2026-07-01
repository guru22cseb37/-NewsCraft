"""
Pydantic v2 models defining the strict request/response contract for /api/v1/generate.
These models are the single source of truth for the JSON shape — the frontend
must never guess at field names beyond what's documented here.
"""
from datetime import datetime, timezone
from enum import Enum
from typing import List, Literal

from pydantic import BaseModel, Field, field_validator


class InputType(str, Enum):
    TOPIC = "topic"
    ARTICLE = "article"


class Category(str, Enum):
    POLITICS = "Politics"
    BUSINESS = "Business"
    TECHNOLOGY = "Technology"
    HEALTH = "Health"
    SCIENCE = "Science"
    SPORTS = "Sports"
    ENTERTAINMENT = "Entertainment"
    WORLD = "World"
    ENVIRONMENT = "Environment"
    OTHER = "Other"


class GenerateRequest(BaseModel):
    input_type: InputType
    content: str = Field(..., min_length=1)

    @field_validator("content")
    @classmethod
    def _strip_and_check(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("content must not be empty or whitespace-only")
        return stripped


class ReadabilityScore(BaseModel):
    flesch_reading_ease: float
    grade_level: str


class GenerateResponse(BaseModel):
    headline: str
    summary: str
    keywords: List[str]
    seo_title: str
    meta_description: str
    category: Category
    readability_score: ReadabilityScore
    confidence_score: float = Field(..., ge=0.0, le=1.0)
    fact_check_flags: List[str] = Field(default_factory=list)
    generated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class ErrorResponse(BaseModel):
    error: Literal[True] = True
    message: str
    code: Literal["VALIDATION_ERROR", "AI_PROVIDER_ERROR", "RATE_LIMIT", "SERVER_ERROR"]


class HealthResponse(BaseModel):
    status: Literal["ok"] = "ok"


# --- Internal shape used only between claude_client and the route layer ---
class RawBriefFromModel(BaseModel):
    """What we expect Claude's first-pass JSON to look like, before we attach
    the locally-computed readability score and merge in verification notes."""

    headline: str
    summary: str
    keywords: List[str]
    seo_title: str
    meta_description: str
    category: Category
    confidence_score: float = Field(..., ge=0.0, le=1.0)
    fact_check_flags: List[str] = Field(default_factory=list)


class VerificationResult(BaseModel):
    verified: bool
    notes: str = ""
