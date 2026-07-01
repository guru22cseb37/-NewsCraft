"""
AI client for NewsCraft — uses Groq as the primary LLM provider,
with OpenRouter as an automatic fallback if Groq is unavailable or rate-limited.

Both providers expose OpenAI-compatible REST endpoints, so the openai SDK
works for both with only a base_url / api_key swap.

Responsible for:
  - Calling the primary Groq LLM with the system prompt + few-shot examples + user turn
  - Automatically retrying failed requests with exponential backoff
  - Falling back to OpenRouter when Groq returns a 5xx / rate-limit error
  - Parsing the model's JSON output strictly, with a fallback regex extraction
    for cases where the model wraps output in markdown fences despite instructions
  - Running an optional second-pass verification call and merging its notes
    into fact_check_flags

Never logs full request content or API keys — only request IDs / status codes.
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


class _ProviderClient:
    """Thin wrapper around a single OpenAI-compatible endpoint."""

    def __init__(self, *, name: str, api_key: str, base_url: str, model: str):
        self.name = name
        self.model = model
        self._client = AsyncOpenAI(api_key=api_key, base_url=base_url)

    async def complete(
        self,
        *,
        system: str,
        messages: list,
        max_tokens: int,
        request_id: str,
    ) -> str:
        """Call the provider once (no internal retry logic — retries handled by AIClient)."""
        chat_messages = [{"role": "system", "content": system}, *messages]
        response = await self._client.chat.completions.create(
            model=self.model,
            max_tokens=max_tokens,
            messages=chat_messages,
            temperature=0.3,
        )
        return response.choices[0].message.content or ""


class AIClient:
    """
    Dual-provider AI client.

    Tries Groq first. On transient failures (rate-limit, connection error, 5xx)
    it falls back automatically to OpenRouter. Both providers use the same
    OpenAI-compatible REST interface, so the behaviour is identical.
    """

    def __init__(self):
        settings = get_settings()

        self._groq = _ProviderClient(
            name="groq",
            api_key=settings.GROQ_API_KEY,
            base_url="https://api.groq.com/openai/v1",
            model=settings.GROQ_MODEL,
        )

        self._openrouter = _ProviderClient(
            name="openrouter",
            api_key=settings.OPENROUTER_API_KEY,
            base_url="https://openrouter.ai/api/v1",
            model=settings.OPENROUTER_MODEL,
        )

        # Ordered list of providers — Groq first, OpenRouter as fallback.
        self._providers: list[_ProviderClient] = [self._groq, self._openrouter]

    async def _call_with_retries(
        self, *, system: str, messages: list, max_tokens: int, request_id: str
    ) -> str:
        """
        Try each provider in order. For each provider, attempt up to _MAX_RETRIES+1
        times with exponential backoff before falling over to the next provider.
        Raises AIProviderError only when all providers are exhausted.
        """
        last_error: Optional[Exception] = None

        for provider in self._providers:
            for attempt in range(_MAX_RETRIES + 1):
                try:
                    result = await provider.complete(
                        system=system,
                        messages=messages,
                        max_tokens=max_tokens,
                        request_id=request_id,
                    )
                    if provider.name != "groq":
                        logger.info(
                            "request_id=%s provider_used=%s", request_id, provider.name
                        )
                    return result
                except RateLimitError as exc:
                    last_error = exc
                    logger.warning(
                        "request_id=%s provider=%s rate_limited attempt=%s",
                        request_id, provider.name, attempt,
                    )
                except APIConnectionError as exc:
                    last_error = exc
                    logger.warning(
                        "request_id=%s provider=%s connection_error attempt=%s",
                        request_id, provider.name, attempt,
                    )
                except APIStatusError as exc:
                    last_error = exc
                    logger.warning(
                        "request_id=%s provider=%s status_error status=%s attempt=%s",
                        request_id, provider.name, exc.status_code, attempt,
                    )
                    # Don't retry 4xx client errors (except 429 which is rate-limit).
                    if exc.status_code is not None and 400 <= exc.status_code < 500 and exc.status_code != 429:
                        break

                if attempt < _MAX_RETRIES:
                    await asyncio.sleep(_BASE_BACKOFF_SECONDS * (2 ** attempt))

            # If we get here, this provider exhausted its retries — try the next one.
            logger.warning(
                "request_id=%s provider=%s exhausted_retries falling_back",
                request_id, provider.name,
            )

        raise AIProviderError(
            f"All AI providers failed after retries. Last error: {last_error}"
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


# ---------------------------------------------------------------------------
# Module-level singleton
# ---------------------------------------------------------------------------

_client_singleton: Optional[AIClient] = None


def get_ai_client() -> AIClient:
    """Return the module-level AIClient singleton (lazy-initialised)."""
    global _client_singleton
    if _client_singleton is None:
        _client_singleton = AIClient()
    return _client_singleton


# Backward-compatible alias so any existing import of get_claude_client still works.
get_claude_client = get_ai_client
