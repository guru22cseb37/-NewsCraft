"""
Route handlers for the NewsCraft generation API.
"""
import logging
import uuid

from fastapi import APIRouter, Query, Request

from app.core.config import get_settings
from app.core.exceptions import ValidationFailedError
from app.core.limiter import limiter
from app.models.schemas import GenerateRequest, GenerateResponse, HealthResponse
from app.services.ai_client import get_ai_client
from app.services.readability import compute_readability

logger = logging.getLogger("newscraft.routes")
router = APIRouter(prefix="/api/v1")


@router.get("/health", response_model=HealthResponse)
async def health() -> HealthResponse:
    return HealthResponse()


@router.post("/generate", response_model=GenerateResponse)
@limiter.limit(get_settings().RATE_LIMIT)
async def generate(
    request: Request,
    body: GenerateRequest,
    skip_verification: bool = Query(
        default=False,
        description="Skip the second-pass fact-verification call for lower latency/cost.",
    ),
) -> GenerateResponse:
    request_id = str(uuid.uuid4())
    settings = get_settings()
    logger.info("request_id=%s generate_started input_type=%s", request_id, body.input_type.value)

    content_len = len(body.content)
    if content_len < settings.MIN_INPUT_CHARS:
        raise ValidationFailedError(
            f"content must be at least {settings.MIN_INPUT_CHARS} characters (got {content_len})"
        )
    if content_len > settings.MAX_INPUT_CHARS:
        raise ValidationFailedError(
            f"content must be at most {settings.MAX_INPUT_CHARS} characters (got {content_len})"
        )

    client = get_ai_client()
    brief = await client.generate_brief(body, request_id=request_id)

    fact_check_flags = list(brief.fact_check_flags)

    if not skip_verification:
        verification = await client.verify_summary(
            content=body.content, summary=brief.summary, request_id=request_id
        )
        if not verification.verified and verification.notes:
            fact_check_flags.append(f"Verification pass: {verification.notes}")

    readability = compute_readability(brief.summary)

    logger.info("request_id=%s generate_succeeded status=200", request_id)

    return GenerateResponse(
        headline=brief.headline,
        summary=brief.summary,
        keywords=brief.keywords,
        seo_title=brief.seo_title,
        meta_description=brief.meta_description,
        category=brief.category,
        readability_score=readability,
        confidence_score=brief.confidence_score,
        fact_check_flags=fact_check_flags,
    )
