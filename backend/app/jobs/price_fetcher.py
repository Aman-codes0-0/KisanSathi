import logging
from datetime import date
from decimal import Decimal
import httpx
from sqlalchemy import select
from app.database import AsyncSessionLocal
from app.models.crop import Crop
from app.models.mandi import Mandi
from app.models.price import MandiPrice

logger = logging.getLogger(__name__)

MOCK_PRICE_DATA = [
    {"mandi": "Ballia Mandi", "crop_en": "wheat", "min": 2100, "max": 2220, "modal": 2160},
    {"mandi": "Gorakhpur Mandi", "crop_en": "wheat", "min": 2080, "max": 2180, "modal": 2120},
    {"mandi": "Varanasi Mandi", "crop_en": "wheat", "min": 2110, "max": 2240, "modal": 2180},
    {"mandi": "Ballia Mandi", "crop_en": "rice", "min": 1850, "max": 2000, "modal": 1920},
    {"mandi": "Gorakhpur Mandi", "crop_en": "rice", "min": 1800, "max": 1950, "modal": 1890},
    {"mandi": "Ballia Mandi", "crop_en": "potato", "min": 800, "max": 950, "modal": 870},
    {"mandi": "Gorakhpur Mandi", "crop_en": "potato", "min": 780, "max": 920, "modal": 850},
    {"mandi": "Varanasi Mandi", "crop_en": "potato", "min": 850, "max": 1000, "modal": 920},
    {"mandi": "Ballia Mandi", "crop_en": "onion", "min": 1300, "max": 1600, "modal": 1450},
    {"mandi": "Gorakhpur Mandi", "crop_en": "tomato", "min": 900, "max": 1300, "modal": 1100},
]


async def fetch_and_store_daily_prices() -> int:
    """Fetch daily mandi prices and store in database, avoiding duplicates for today."""
    today = date.today()
    stored_count = 0

    async with AsyncSessionLocal() as session:
        try:
            # 1. Fetch crops & mandis cache
            crops_res = await session.execute(select(Crop))
            crops = {c.name_en.lower(): c.id for c in crops_res.scalars().all()}

            mandis_res = await session.execute(select(Mandi))
            mandis = {m.name: m.id for m in mandis_res.scalars().all()}

            if not mandis or not crops:
                logger.info("Mandis or crops not initialized yet. Skipping price fetch.")
                return 0

            # 2. Iterate and upsert prices
            for item in MOCK_PRICE_DATA:
                mandi_id = mandis.get(item["mandi"])
                crop_id = crops.get(item["crop_en"].lower())

                if not mandi_id or not crop_id:
                    continue

                # Check if price already exists for today
                check = await session.execute(
                    select(MandiPrice).where(
                        MandiPrice.mandi_id == mandi_id,
                        MandiPrice.crop_id == crop_id,
                        MandiPrice.date == today,
                    )
                )
                existing = check.scalar_one_or_none()

                if not existing:
                    price_record = MandiPrice(
                        mandi_id=mandi_id,
                        crop_id=crop_id,
                        date=today,
                        min_price=Decimal(str(item["min"])),
                        max_price=Decimal(str(item["max"])),
                        modal_price=Decimal(str(item["modal"])),
                        unit="quintal",
                    )
                    session.add(price_record)
                    stored_count += 1

            await session.commit()
            logger.info(f"Daily price fetch job completed: {stored_count} new entries recorded for {today}.")
            return stored_count

        except Exception as e:
            await session.rollback()
            logger.error(f"Error in price fetcher job: {e}")
            return 0

