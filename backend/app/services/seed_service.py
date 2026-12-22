"""Idempotent initial database seeding for fresh cloud deployments."""
import logging
import random
from datetime import date, timedelta
from decimal import Decimal

from sqlalchemy import select

from app.database import AsyncSessionLocal
from app.models.chat import Sponsor
from app.models.crop import Crop
from app.models.mandi import Mandi
from app.models.price import MandiPrice

logger = logging.getLogger(__name__)

CROPS_SEED = [
    {"name_en": "wheat", "name_hi": "गेहूँ", "emoji": "🌾", "category": "grain", "base_price": 2150},
    {"name_en": "rice", "name_hi": "धान", "emoji": "🍚", "category": "grain", "base_price": 1900},
    {"name_en": "potato", "name_hi": "आलू", "emoji": "🥔", "category": "vegetable", "base_price": 850},
    {"name_en": "onion", "name_hi": "प्याज", "emoji": "🧅", "category": "vegetable", "base_price": 1500},
    {"name_en": "tomato", "name_hi": "टमाटर", "emoji": "🍅", "category": "vegetable", "base_price": 1100},
    {"name_en": "sugarcane", "name_hi": "गन्ना", "emoji": "🎋", "category": "cash_crop", "base_price": 350},
    {"name_en": "maize", "name_hi": "मक्का", "emoji": "🌽", "category": "grain", "base_price": 1800},
    {"name_en": "mustard", "name_hi": "सरसों", "emoji": "🌼", "category": "oilseed", "base_price": 4800},
    {"name_en": "pea", "name_hi": "मटर", "emoji": "🫛", "category": "vegetable", "base_price": 2600},
    {"name_en": "garlic", "name_hi": "लहसुन", "emoji": "🧄", "category": "vegetable", "base_price": 9500},
]

MANDIS_SEED = [
    {"name": "Ballia Mandi", "district": "Ballia", "state": "Uttar Pradesh", "lat": 25.7556, "lng": 84.1614},
    {"name": "Gorakhpur Mandi", "district": "Gorakhpur", "state": "Uttar Pradesh", "lat": 26.7606, "lng": 83.3732},
    {"name": "Varanasi Mandi", "district": "Varanasi", "state": "Uttar Pradesh", "lat": 25.3176, "lng": 82.9739},
    {"name": "Azamgarh Mandi", "district": "Azamgarh", "state": "Uttar Pradesh", "lat": 26.0670, "lng": 83.1852},
    {"name": "Deoria Mandi", "district": "Deoria", "state": "Uttar Pradesh", "lat": 26.5032, "lng": 83.7814},
    {"name": "Jaunpur Mandi", "district": "Jaunpur", "state": "Uttar Pradesh", "lat": 25.7465, "lng": 82.6837},
    {"name": "Mirzapur Mandi", "district": "Mirzapur", "state": "Uttar Pradesh", "lat": 25.1460, "lng": 82.5697},
    {"name": "Ghazipur Mandi", "district": "Ghazipur", "state": "Uttar Pradesh", "lat": 25.5787, "lng": 83.5719},
    {"name": "Basti Mandi", "district": "Basti", "state": "Uttar Pradesh", "lat": 26.8014, "lng": 82.7285},
    {"name": "Maharajganj Mandi", "district": "Maharajganj", "state": "Uttar Pradesh", "lat": 27.1500, "lng": 83.5333},
]


async def seed_if_empty() -> None:
    """Populate initial crops, mandis, 30-day prices, and sponsors if DB is empty."""
    async with AsyncSessionLocal() as session:
        existing_crop = (await session.execute(select(Crop.id).limit(1))).scalar_one_or_none()
        if existing_crop is not None:
            return

        logger.info("🌱 Empty database detected — running initial seed...")

        crops = [
            Crop(
                name_en=c["name_en"],
                name_hi=c["name_hi"],
                emoji=c["emoji"],
                category=c["category"],
            )
            for c in CROPS_SEED
        ]
        mandis = [
            Mandi(
                name=m["name"],
                district=m["district"],
                state=m["state"],
                latitude=Decimal(str(m["lat"])),
                longitude=Decimal(str(m["lng"])),
            )
            for m in MANDIS_SEED
        ]
        session.add_all(crops + mandis)
        await session.flush()

        today = date.today()
        price_rows: list[MandiPrice] = []
        for day_offset in range(30):
            target_date = today - timedelta(days=day_offset)
            for crop, c_data in zip(crops, CROPS_SEED):
                base_price = c_data["base_price"]
                for mandi in mandis[:4]:
                    modal = round(base_price * (1.0 + random.uniform(-0.04, 0.04)), -1)
                    price_rows.append(
                        MandiPrice(
                            mandi_id=mandi.id,
                            crop_id=crop.id,
                            date=target_date,
                            min_price=Decimal(str(round(modal * 0.94, -1))),
                            max_price=Decimal(str(round(modal * 1.05, -1))),
                            modal_price=Decimal(str(modal)),
                            unit="quintal",
                        )
                    )

        sponsors = [
            Sponsor(
                name="इफको (IFFCO) नैनो यूरिया",
                category="fertiliser",
                ad_content="फसल की बेहतर बढ़वार हेतु IFFCO नैनो यूरिया का छिड़काव करें।",
            ),
            Sponsor(
                name="महिंद्रा ट्रैक्टर",
                category="equipment",
                ad_content="आधुनिक कृषि उपकरण और ट्रैक्टर आसान किस्तों पर।",
            ),
            Sponsor(
                name="SBI किसान क्रेडिट कार्ड",
                category="bank",
                ad_content="कम ब्याज दर पर आसान किसान लोन व केसीसी सुविधा।",
            ),
        ]

        session.add_all(price_rows + sponsors)
        await session.commit()
        logger.info(f"✅ Initial seed complete ({len(price_rows)} price records).")
