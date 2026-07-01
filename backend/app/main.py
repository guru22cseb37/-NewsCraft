"""
NewsCraft backend entrypoint.

Run locally with:
    uvicorn app.main:app --reload
"""
import logging

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi.errors import RateLimitExceeded

from app.core.config import get_settings
from app.core.exceptions import NewsCraftError
from app.core.limiter import limiter
from app.routes import generate

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s %(message)s",
)
logger = logging.getLogger("newscraft.main")

settings = get_settings()

app = FastAPI(
    title="NewsCraft API",
    description="AI-powered pipeline that turns a topic or article into an SEO-optimized news brief.",
    version="1.0.0",
)

app.state.limiter = limiter

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list if settings.ENVIRONMENT != "development" else ["*"],
    allow_credentials=False if settings.ENVIRONMENT == "development" else True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(request: Request, exc: RateLimitExceeded) -> JSONResponse:
    return JSONResponse(
        status_code=429,
        content={"error": True, "message": "Rate limit exceeded. Please slow down.", "code": "RATE_LIMIT"},
    )


@app.exception_handler(NewsCraftError)
async def newscraft_error_handler(request: Request, exc: NewsCraftError) -> JSONResponse:
    logger.warning("handled_error code=%s status=%s", exc.code, exc.status_code)
    return JSONResponse(status_code=exc.status_code, content=exc.to_dict())


@app.exception_handler(RequestValidationError)
async def validation_error_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    return JSONResponse(
        status_code=422,
        content={
            "error": True,
            "message": "Request validation failed. Check that input_type and content are provided correctly.",
            "code": "VALIDATION_ERROR",
        },
    )


@app.exception_handler(Exception)
async def unhandled_error_handler(request: Request, exc: Exception) -> JSONResponse:
    # Never leak a raw stack trace to the client.
    logger.exception("unhandled_error path=%s", request.url.path)
    return JSONResponse(
        status_code=500,
        content={"error": True, "message": "An unexpected server error occurred.", "code": "SERVER_ERROR"},
    )


app.include_router(generate.router)


@app.get("/")
async def root():
    return {"service": "newscraft-api", "status": "running", "docs": "/docs"}
