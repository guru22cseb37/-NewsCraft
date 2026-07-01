"""
Shared slowapi Limiter instance. Lives in its own module so both `main.py`
(which attaches it to app.state) and `routes/generate.py` (which decorates
the endpoint with it) can import it without a circular dependency.
"""
from slowapi import Limiter
from slowapi.util import get_remote_address

from app.core.config import get_settings

settings = get_settings()

limiter = Limiter(key_func=get_remote_address, default_limits=[settings.RATE_LIMIT])
