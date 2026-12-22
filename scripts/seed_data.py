"""
Database Seeding Script for KisanSaathi.
Populates initial Crops, Mandis, and 30-day historical prices for Eastern UP.
Run using: python scripts/seed_data.py
"""
import asyncio
import os
import random
import sys
from datetime import date, timedelta
from decimal import Decimal

# Add backend to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend")))
if sys.platform == "win32":
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")

from sqlalchemy import select
from app.database import AsyncSessionLocal, create_tables
from app.models.crop import Crop
from app.models.mandi import Mandi
from app.models.price import MandiPrice
from app.models.chat import Sponsor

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


async def seed():
    print("🌱 Starting KisanSaathi database seed...")
    await create_tables()

    async with AsyncSessionLocal() as session:
        # 1. Seed Crops
        crop_map = {}
        for c_data in CROPS_SEED:
            res = await session.execute(select(Crop).where(Crop.name_en == c_data["name_en"]))
            crop = res.scalar_one_or_none()
            if not crop:
                crop = Crop(
                    name_en=c_data["name_en"],
                    name_hi=c_data["name_hi"],
                    emoji=c_data["emoji"],
                    category=c_data["category"],
                )
                session.add(crop)
                await session.flush()
                print(f"  + Added crop: {crop.name_hi} ({crop.name_en})")
            crop_map[c_data["name_en"]] = (crop.id, c_data["base_price"])

        # 2. Seed Mandis
        mandi_ids = []
        for m_data in MANDIS_SEED:
            res = await session.execute(select(Mandi).where(Mandi.name == m_data["name"]))
            mandi = res.scalar_one_or_none()
            if not mandi:
                mandi = Mandi(
                    name=m_data["name"],
                    district=m_data["district"],
                    state=m_data["state"],
                    latitude=Decimal(str(m_data["lat"])),
                    longitude=Decimal(str(m_data["lng"])),
                )
                session.add(mandi)
                await session.flush()
                print(f"  + Added mandi: {mandi.name} ({mandi.district})")
            mandi_ids.append(mandi.id)

        # 3. Seed 30 days of historical prices for key crops across mandis
        today = date.today()
        seeded_prices = 0

        for day_offset in range(30):
            target_date = today - timedelta(days=day_offset)

            for crop_en, (crop_id, base_price) in crop_map.items():
                for mandi_id in mandi_ids[:4]:  # Top 4 mandis for dense chart data
                    # Random price fluctuation ± 5%
                    variation = random.uniform(-0.04, 0.04)
                    modal = round(base_price * (1.0 + variation), -1)
                    min_p = round(modal * 0.94, -1)
                    max_p = round(modal * 1.05, -1)

                    # Check existence
                    chk = await session.execute(
                        select(MandiPrice).where(
                            MandiPrice.mandi_id == mandi_id,
                            MandiPrice.crop_id == crop_id,
                            MandiPrice.date == target_date,
                        )
                    )
                    if not chk.scalar_one_or_none():
                        price_entry = MandiPrice(
                            mandi_id=mandi_id,
                            crop_id=crop_id,
                            date=target_date,
                            min_price=Decimal(str(min_p)),
                            max_price=Decimal(str(max_p)),
                            modal_price=Decimal(str(modal)),
                            unit="quintal",
                        )
                        session.add(price_entry)
                        seeded_prices += 1

        # 4. Seed Sponsors
        s_res = await session.execute(select(Sponsor))
        if not s_res.scalar_one_or_none():
            sponsors = [
                Sponsor(name="इफको (IFFCO) नैनो यूरिया", category="fertiliser", ad_content="फसल की बेहतर बढ़वार हेतु IFFCO नैनो यूरिया का छिड़काव करें।"),
                Sponsor(name="महिंद्रा ट्रैक्टर", category="equipment", ad_content="आधुनिक कृषि उपकरण और ट्रैक्टर आसान किस्तों पर।"),
                Sponsor(name="SBI किसान क्रेडिट कार्ड", category="bank", ad_content="कम ब्याज दर पर आसान किसान लोन व केसीसी सुविधा।"),
            ]
            session.add_all(sponsors)
            print("  + Added 3 promotional sponsors")

        await session.commit()
        print(f"✅ Seeding complete! {seeded_prices} price records generated.")


if __name__ == "__main__":
    asyncio.run(seed())
