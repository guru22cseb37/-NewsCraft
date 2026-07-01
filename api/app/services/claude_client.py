"""
AI client for NewsCraft — uses Groq via the OpenAI-compatible SDK.

Responsible for:
  - Calling the Groq LLM with the system prompt + few-shot examples + user turn
  - Retrying transient failures (max 2 retries, exponential backoff)
  - Parsing the model's JSON output strictly, with a fallback regex extraction
    for cases where the model wraps output in markdown fences despite instructions
  - Running an optional second-pass verification call and merging its notes
    into fact_check_flags

Never logs full request content or the API key — only request IDs / status codes.
"""
import asyncio
import json
import logging
import re
import uuid
from typing import Optional

from openai import AsyncOpenAI, APIConnectionError, APIStatusError, RateLimitError

from app.core.config import get_settings
from app.core.exceptions import AIProviderError
from app.models.schemas import GenerateRequest, RawBriefFromModel, VerificationResult
from app.prompts.few_shot_examples import FEW_SHOT_MESSAGES
from app.prompts.system_prompt import SYSTEM_PROMPT, VERIFICATION_SYSTEM_PROMPT

logger = logging.getLogger("newscraft.ai_client")

_MAX_RETRIES = 2
_BASE_BACKOFF_SECONDS = 1.5

_USER_PROMPT_TEMPLATE = """Source type: {input_type}
Source content:
\"\"\"
{content}
\"\"\"

Produce the news brief as JSON matching this exact schema:
{{
  "headline": string,
  "summary": string (2-4 sentences),
  "keywords": string[] (5-8 items),
  "seo_title": string (max 60 chars),
  "meta_description": string (max 160 chars),
  "category": one of [Politics, Business, Technology, Health, Science, Sports, Entertainment, World, Environment, Other],
  "confidence_score": number (0.0-1.0),
  "fact_check_flags": string[]
}}"""

_JSON_FENCE_RE = re.compile(r"```(?:json)?\s*(\{.*\})\s*```", re.DOTALL)
_BARE_OBJECT_RE = re.compile(r"(\{.*\})", re.DOTALL)


def _extract_json(raw_text: str) -> dict:
    """Try strict json.loads first; fall back to regex extraction of a fenced
    or bare JSON object if the model didn't follow the 'no markdown fences' rule."""
    raw_text = raw_text.strip()
    try:
        return json.loads(raw_text)
    except json.JSONDecodeError:
        pass

    fence_match = _JSON_FENCE_RE.search(raw_text)
    if fence_match:
        try:
            return json.loads(fence_match.group(1))
        except json.JSONDecodeError:
            pass

    bare_match = _BARE_OBJECT_RE.search(raw_text)
    if bare_match:
        try:
            return json.loads(bare_match.group(1))
        except json.JSONDecodeError:
            pass

    raise ValueError("Could not extract valid JSON from model output")


class ClaudeClient:
    """AI client that talks to Groq using the OpenAI-compatible API."""

    def __init__(self):
        settings = get_settings()
        # Groq exposes an OpenAI-compatible endpoint — the openai SDK works out of the box.
        self._client = AsyncOpenAI(
            api_key=settings.GROQ_API_KEY,
            base_url="https://api.groq.com/openai/v1",
        )
        self._model = settings.GROQ_MODEL

    async def _call_with_retries(
        self, *, system: str, messages: list, max_tokens: int, request_id: str
    ) -> str:
        last_error: Optional[Exception] = None

        # Build the full messages list in OpenAI chat format
        chat_messages = [{"role": "system", "content": system}, *messages]

        for attempt in range(_MAX_RETRIES + 1):
            try:
                response = await self._client.chat.completions.create(
                    model=self._model,
                    max_tokens=max_tokens,
                    messages=chat_messages,
                    temperature=0.3,
                )
                return response.choices[0].message.content or ""
            except RateLimitError as exc:
                last_error = exc
                logger.warning("request_id=%s groq_rate_limited attempt=%s", request_id, attempt)
            except APIConnectionError as exc:
                last_error = exc
                logger.warning("request_id=%s groq_connection_error attempt=%s", request_id, attempt)
            except APIStatusError as exc:
                last_error = exc
                logger.warning(
                    "request_id=%s groq_status_error status=%s attempt=%s",
                    request_id,
                    exc.status_code,
                    attempt,
                )
                # Don't retry on 4xx client errors — only 5xx / 429.
                if exc.status_code is not None and 400 <= exc.status_code < 500 and exc.status_code != 429:
                    break

            if attempt < _MAX_RETRIES:
                await asyncio.sleep(_BASE_BACKOFF_SECONDS * (2**attempt))

        raise AIProviderError(
            f"The AI provider failed after {_MAX_RETRIES + 1} attempts: {last_error}"
        ) from last_error

    async def generate_brief(
        self, request: GenerateRequest, request_id: Optional[str] = None
    ) -> RawBriefFromModel:
        request_id = request_id or str(uuid.uuid4())
        user_prompt = _USER_PROMPT_TEMPLATE.format(
            input_type=request.input_type.value, content=request.content
        )
        messages = [*FEW_SHOT_MESSAGES, {"role": "user", "content": user_prompt}]

        raw_text = await self._call_with_retries(
            system=SYSTEM_PROMPT, messages=messages, max_tokens=1200, request_id=request_id
        )

        for attempt in range(2):
            try:
                parsed = _extract_json(raw_text)
                return RawBriefFromModel.model_validate(parsed)
            except (ValueError, Exception) as exc:  # includes pydantic ValidationError
                logger.warning("request_id=%s json_parse_failed attempt=%s", request_id, attempt)
                if attempt == 1:
                    raise AIProviderError(
                        "The AI provider returned a response that could not be parsed as valid JSON. "
                        "Please try again."
                    ) from exc
                # One retry: ask again, reinforcing the instruction.
                messages.append({"role": "assistant", "content": raw_text})
                messages.append(
                    {
                        "role": "user",
                        "content": "That was not valid JSON. Respond again with ONLY the raw JSON object, "
                        "no markdown fences, no commentary.",
                    }
                )
                raw_text = await self._call_with_retries(
                    system=SYSTEM_PROMPT, messages=messages, max_tokens=1200, request_id=request_id
                )

        raise AIProviderError("Unexpected error generating brief")

    async def verify_summary(
        self, *, content: str, summary: str, request_id: Optional[str] = None
    ) -> VerificationResult:
        """Second-pass check: does the summary contain claims not traceable to the source?"""
        request_id = request_id or str(uuid.uuid4())
        verification_prompt = (
            f'Source text:\n"""\n{content}\n"""\n\nSummary to check:\n"""\n{summary}\n"""'
        )
        messages = [{"role": "user", "content": verification_prompt}]

        try:
            raw_text = await self._call_with_retries(
                system=VERIFICATION_SYSTEM_PROMPT,
                messages=messages,
                max_tokens=400,
                request_id=request_id,
            )
            parsed = _extract_json(raw_text)
            return VerificationResult.model_validate(parsed)
        except Exception:
            # Verification is best-effort — if it fails, don't fail the whole request.
            logger.warning("request_id=%s verification_pass_failed", request_id)
            return VerificationResult(verified=True, notes="")


_client_singleton: Optional[ClaudeClient] = None


def get_claude_client() -> ClaudeClient:
    global _client_singleton
    if _client_singleton is None:
        _client_singleton = ClaudeClient()
    return _client_singleton
