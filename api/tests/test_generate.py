"""
Basic backend tests for /api/v1/generate.

Run with:  pytest -v
Requires ANTHROPIC_API_KEY to be set to *some* non-placeholder string in the
test environment (config validation requires it), but the Claude client itself
is mocked in every test below so no real API calls or costs are incurred.
"""
import os
from unittest.mock import AsyncMock, patch

import pytest
from fastapi.testclient import TestClient

os.environ.setdefault("ANTHROPIC_API_KEY", "sk-ant-test-placeholder-not-real")
os.environ.setdefault("ALLOWED_ORIGINS", "http://localhost:5173")

from app.main import app  # noqa: E402
from app.models.schemas import RawBriefFromModel, VerificationResult  # noqa: E402

client = TestClient(app)

VALID_BODY = {
    "input_type": "article",
    "content": "A city council voted 6-2 last night to approve a new downtown park budget of "
    "$2.4 million, funded through a combination of municipal bonds and a state grant. "
    "Construction is expected to begin in the spring.",
}

FAKE_BRIEF = RawBriefFromModel(
    headline="City Council Approves $2.4M Downtown Park Budget",
    summary="A city council voted 6-2 to approve a $2.4 million budget for a new downtown "
    "park, funded by municipal bonds and a state grant. Construction is expected to begin in the spring.",
    keywords=["downtown park", "city council vote", "municipal bonds", "state grant", "park construction"],
    seo_title="City Council Approves $2.4M Downtown Park Plan",
    meta_description="City council approves a $2.4 million downtown park budget, funded by bonds and a state grant.",
    category="Politics",
    confidence_score=0.9,
    fact_check_flags=[],
)


@pytest.fixture(autouse=True)
def _clear_settings_cache():
    from app.core.config import get_settings

    get_settings.cache_clear()
    yield
    get_settings.cache_clear()


def test_health_check():
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_valid_request_returns_200():
    with patch("app.routes.generate.get_claude_client") as mock_get_client:
        mock_client = AsyncMock()
        mock_client.generate_brief.return_value = FAKE_BRIEF
        mock_client.verify_summary.return_value = VerificationResult(verified=True, notes="")
        mock_get_client.return_value = mock_client

        response = client.post("/api/v1/generate", json=VALID_BODY)

    assert response.status_code == 200
    data = response.json()
    assert data["headline"] == FAKE_BRIEF.headline
    assert data["category"] == "Politics"
    assert "readability_score" in data
    assert "flesch_reading_ease" in data["readability_score"]
    assert 0.0 <= data["confidence_score"] <= 1.0
    assert isinstance(data["fact_check_flags"], list)


def test_oversized_input_returns_422():
    oversized_body = {"input_type": "article", "content": "x" * 25000}
    response = client.post("/api/v1/generate", json=oversized_body)

    assert response.status_code == 422
    data = response.json()
    assert data["error"] is True
    assert data["code"] == "VALIDATION_ERROR"


def test_empty_input_returns_422():
    empty_body = {"input_type": "article", "content": "   "}
    response = client.post("/api/v1/generate", json=empty_body)
    assert response.status_code == 422


def test_mocked_claude_failure_returns_ai_provider_error_shape():
    from app.core.exceptions import AIProviderError

    with patch("app.routes.generate.get_claude_client") as mock_get_client:
        mock_client = AsyncMock()
        mock_client.generate_brief.side_effect = AIProviderError(
            "The AI provider failed after 3 attempts: simulated outage"
        )
        mock_get_client.return_value = mock_client

        response = client.post("/api/v1/generate", json=VALID_BODY)

    assert response.status_code == 502
    data = response.json()
    assert data["error"] is True
    assert data["code"] == "AI_PROVIDER_ERROR"
    assert "message" in data


def test_skip_verification_query_param_avoids_verification_call():
    with patch("app.routes.generate.get_claude_client") as mock_get_client:
        mock_client = AsyncMock()
        mock_client.generate_brief.return_value = FAKE_BRIEF
        mock_get_client.return_value = mock_client

        response = client.post("/api/v1/generate?skip_verification=true", json=VALID_BODY)

    assert response.status_code == 200
    mock_client.verify_summary.assert_not_called()
