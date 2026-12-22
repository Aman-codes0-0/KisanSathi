import json
import logging
import time
from typing import Any
import redis.asyncio as aioredis
from app.config import settings

logger = logging.getLogger(__name__)

_redis_client = None
_redis_available = True
_last_redis_check = 0

# In-memory dictionary fallback when Redis is offline
_mem_cache: dict[str, tuple[str, float]] = {}


async def get_redis() -> aioredis.Redis | None:
    global _redis_client, _redis_available, _last_redis_check
    redis_url = (settings.redis_url or "").strip()
    if not redis_url or (settings.environment == "production" and "localhost" in redis_url):
        return None

    now = time.time()

    # If Redis previously failed, avoid retrying for 30 seconds
    if not _redis_available and (now - _last_redis_check) < 30:
        return None

    if _redis_client is None:
        try:
            _redis_client = aioredis.from_url(
                redis_url,
                encoding="utf-8",
                decode_responses=True,
                socket_connect_timeout=2.0,
                socket_timeout=2.0,
            )
        except Exception as e:
            _redis_available = False
            _last_redis_check = now
            return None
    return _redis_client


async def cache_get(key: str) -> str | None:
    global _redis_available, _last_redis_check
    # Try Redis
    r = await get_redis()
    if r:
        try:
            val = await r.get(key)
            _redis_available = True
            return val
        except Exception:
            _redis_available = False
            _last_redis_check = time.time()

    # Memory fallback
    if key in _mem_cache:
        val, expiry = _mem_cache[key]
        if time.time() < expiry:
            return val
        else:
            del _mem_cache[key]
    return None


async def cache_set(key: str, value: str, ttl: int = 3600) -> bool:
    global _redis_available, _last_redis_check
    # Always save to memory cache
    _mem_cache[key] = (value, time.time() + ttl)

    # Try Redis
    r = await get_redis()
    if r:
        try:
            await r.setex(key, ttl, value)
            _redis_available = True
            return True
        except Exception:
            _redis_available = False
            _last_redis_check = time.time()
    return True


async def cache_delete(key: str) -> bool:
    global _redis_available, _last_redis_check
    if key in _mem_cache:
        del _mem_cache[key]

    r = await get_redis()
    if r:
        try:
            await r.delete(key)
            return True
        except Exception:
            _redis_available = False
            _last_redis_check = time.time()
    return True


async def cache_get_json(key: str) -> Any | None:
    val = await cache_get(key)
    if val:
        try:
            return json.loads(val)
        except json.JSONDecodeError:
            return None
    return None


async def cache_set_json(key: str, value: Any, ttl: int = 3600) -> bool:
    return await cache_set(key, json.dumps(value, ensure_ascii=False, default=str), ttl)


async def close_redis():
    global _redis_client
    if _redis_client:
        try:
            await _redis_client.close()
        except Exception:
            pass
        _redis_client = None
