import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import create_tables
from app.services.seed_service import seed_if_empty
from app.utils.cache import close_redis
from app.routers import auth, prices, alerts, weather, advisory, admin

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger("kisansathi")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup and shutdown events."""
    logger.info("🌾 Starting KisanSaathi Backend Service...")
    # 1. Initialize DB tables and seed initial data if empty
    try:
        await create_tables()
        await seed_if_empty()
        logger.info("✅ Database tables checked/created.")
    except Exception as e:
        logger.warning(f"Database initialization deferred (DB not running yet): {e}")

    # 2. Initialize background scheduler
    scheduler = None
    try:
        from apscheduler.schedulers.asyncio import AsyncIOScheduler
        from app.jobs.price_fetcher import fetch_and_store_daily_prices
        from app.jobs.weather_fetcher import fetch_and_check_weather_alerts

        scheduler = AsyncIOScheduler()
        # Daily price fetch at 6:00 AM UTC (11:30 AM IST)
        scheduler.add_job(fetch_and_store_daily_prices, "cron", hour=6, minute=0, id="daily_prices")
        # Weather alerts every 3 hours
        scheduler.add_job(fetch_and_check_weather_alerts, "interval", hours=3, id="weather_alerts")
        scheduler.start()
        logger.info("✅ APScheduler jobs configured & running.")
    except Exception as e:
        logger.warning(f"APScheduler initialization skipped: {e}")

    yield

    # Shutdown
    logger.info("🛑 Shutting down KisanSaathi Backend...")
    if scheduler and scheduler.running:
        scheduler.shutdown(wait=False)
    await close_redis()


app = FastAPI(
    title="KisanSaathi API",
    description="Farmer Mandi Price and Advisory API for Uttar Pradesh (Hindi & Bhojpuri)",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS configuration
_cors_origins = (
    ["*"]
    if settings.environment == "development" or settings.allowed_origins.strip() == "*"
    else settings.origins_list
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers with v1 prefix
app.include_router(auth.router, prefix="/api/v1")
app.include_router(prices.router, prefix="/api/v1")
app.include_router(alerts.router, prefix="/api/v1")
app.include_router(weather.router, prefix="/api/v1")
app.include_router(advisory.router, prefix="/api/v1")
app.include_router(admin.router, prefix="/api/v1")


@app.get("/health", tags=["Health"])
async def health_check():
    """Health check endpoint for Docker and monitoring."""
    return {
        "status": "healthy",
        "service": settings.app_name,
        "environment": settings.environment,
        "version": "1.0.0",
    }


@app.get("/", tags=["Root"])
async def root():
    """Root info page."""
    return {
        "message": "🌾 किसान साथी API में आपका स्वागत है!",
        "docs_url": "/docs",
        "tagline": "सही भाव, सही मौसम, सही सलाह",
    }

