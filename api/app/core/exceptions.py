"""
Custom exceptions and the consistent error response shape used across the API.

Every error the client sees, regardless of where it originates, is normalized to:

    { "error": true, "message": str, "code": str }

code is one of: VALIDATION_ERROR | AI_PROVIDER_ERROR | RATE_LIMIT | SERVER_ERROR
"""
from typing import Literal

ErrorCode = Literal["VALIDATION_ERROR", "AI_PROVIDER_ERROR", "RATE_LIMIT", "SERVER_ERROR"]


class NewsCraftError(Exception):
    """Base application error. Carries an HTTP status and a stable error code."""

    status_code: int = 500
    code: ErrorCode = "SERVER_ERROR"

    def __init__(self, message: str):
        self.message = message
        super().__init__(message)

    def to_dict(self) -> dict:
        return {"error": True, "message": self.message, "code": self.code}


class ValidationFailedError(NewsCraftError):
    status_code = 422
    code = "VALIDATION_ERROR"


class AIProviderError(NewsCraftError):
    status_code = 502
    code = "AI_PROVIDER_ERROR"


class RateLimitedError(NewsCraftError):
    status_code = 429
    code = "RATE_LIMIT"


class ServerError(NewsCraftError):
    status_code = 500
    code = "SERVER_ERROR"
