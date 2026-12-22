from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
from app.config import settings


def _prepare_database_config(raw_url: str) -> tuple[str, dict]:
    """Normalize cloud Postgres URLs (Neon/Render/Supabase) for asyncpg."""
    url = raw_url.strip()
    if url.startswith("postgres://"):
        url = "postgresql+asyncpg://" + url[len("postgres://"):]
    elif url.startswith("postgresql://"):
        url = "postgresql+asyncpg://" + url[len("postgresql://"):]

    connect_args: dict = {}
    if url.startswith("postgresql+asyncpg://"):
        parts = urlsplit(url)
        query_items = parse_qsl(parts.query, keep_blank_values=True)
        filtered_items = []
        ssl_required = False

        for k, v in query_items:
            key_lower = k.lower()
            if key_lower == "sslmode":
                if v.lower() in {"require", "verify-ca", "verify-full"}:
                    ssl_required = True
            elif key_lower == "channel_binding":
                # asyncpg does not accept libpq's channel_binding keyword argument
                continue
            else:
                filtered_items.append((k, v))

        if ssl_required:
            connect_args["ssl"] = "require"

        url = urlunsplit((parts.scheme, parts.netloc, parts.path, urlencode(filtered_items), parts.fragment))

    return url, connect_args


_db_url, _connect_args = _prepare_database_config(settings.database_url)

engine_kwargs: dict = {
    "echo": settings.environment == "development",
    "pool_pre_ping": True,
}

if _connect_args:
    engine_kwargs["connect_args"] = _connect_args

# Only pass pool_size for PostgreSQL / non-SQLite
if "sqlite" not in _db_url:
    engine_kwargs["pool_size"] = 5
    engine_kwargs["max_overflow"] = 10

engine = create_async_engine(_db_url, **engine_kwargs)

AsyncSessionLocal = async_sessionmaker(
    engine, class_=AsyncSession, expire_on_commit=False
)


class Base(DeclarativeBase):
    pass


async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


async def create_tables():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
