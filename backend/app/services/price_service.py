import math
import logging
from datetime import date, timedelta
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, desc, func

from app.models.crop import Crop
from app.models.mandi import Mandi
from app.models.price import MandiPrice, PriceAlert
from app.utils.cache import cache_get_json, cache_set_json

logger = logging.getLogger(__name__)


def _haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate distance in km between two lat/lon points using Haversine formula."""
    R = 6371.0  # Earth radius in km
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


async def get_prices(crop_name_hi: str, district: str, db: AsyncSession) -> list[dict[str, Any]]:
    """
    Fetch today's mandi prices for a crop in a given district.
    Checks Redis cache first (TTL 1 hour). Falls back to DB query.
    """
    cache_key = f"prices:{crop_name_hi}:{district}:{date.today().isoformat()}"
    cached = await cache_get_json(cache_key)
    if cached is not None:
        return cached

    today = date.today()

    stmt = (
        select(
            MandiPrice.id,
            MandiPrice.modal_price,
            MandiPrice.min_price,
            MandiPrice.max_price,
            MandiPrice.unit,
            MandiPrice.date,
            Mandi.name.label("mandi_name"),
            Mandi.district.label("district"),
            Crop.name_hi.label("crop_hi"),
            Crop.name_en.label("crop_en"),
            Crop.emoji,
        )
        .join(Mandi, MandiPrice.mandi_id == Mandi.id)
        .join(Crop, MandiPrice.crop_id == Crop.id)
        .where(
            and_(
                Crop.name_hi == crop_name_hi,
                Mandi.district.ilike(f"%{district}%"),
                MandiPrice.date == today,
            )
        )
        .order_by(desc(MandiPrice.modal_price))
    )

    result = await db.execute(stmt)
    rows = result.mappings().all()

    if not rows:
        # Try yesterday if today has no data
        yesterday = today - timedelta(days=1)
        stmt2 = (
            select(
                MandiPrice.id,
                MandiPrice.modal_price,
                MandiPrice.min_price,
                MandiPrice.max_price,
                MandiPrice.unit,
                MandiPrice.date,
                Mandi.name.label("mandi_name"),
                Mandi.district.label("district"),
                Crop.name_hi.label("crop_hi"),
                Crop.name_en.label("crop_en"),
                Crop.emoji,
            )
            .join(Mandi, MandiPrice.mandi_id == Mandi.id)
            .join(Crop, MandiPrice.crop_id == Crop.id)
            .where(
                and_(
                    Crop.name_hi == crop_name_hi,
                    Mandi.district.ilike(f"%{district}%"),
                    MandiPrice.date == yesterday,
                )
            )
            .order_by(desc(MandiPrice.modal_price))
        )
        result = await db.execute(stmt2)
        rows = result.mappings().all()

    prices = [
        {
            "id": row["id"],
            "mandi_name": row["mandi_name"],
            "district": row["district"],
            "crop_hi": row["crop_hi"],
            "crop_en": row["crop_en"],
            "emoji": row["emoji"],
            "modal_price": float(row["modal_price"]) if row["modal_price"] else 0,
            "min_price": float(row["min_price"]) if row["min_price"] else None,
            "max_price": float(row["max_price"]) if row["max_price"] else None,
            "unit": row["unit"],
            "date": row["date"].isoformat() if row["date"] else None,
        }
        for row in rows
    ]

    if prices:
        await cache_set_json(cache_key, prices, ttl=3600)

    return prices


async def get_price_trend(
    crop_id: int, mandi_id: int, days: int, db: AsyncSession
) -> list[dict[str, Any]]:
    """
    Fetch historical mandi prices for a crop at a specific mandi for the last N days.
    """
    cache_key = f"trend:{crop_id}:{mandi_id}:{days}"
    cached = await cache_get_json(cache_key)
    if cached is not None:
        return cached

    since = date.today() - timedelta(days=days)

    stmt = (
        select(
            MandiPrice.date,
            MandiPrice.modal_price,
            MandiPrice.min_price,
            MandiPrice.max_price,
            Mandi.name.label("mandi_name"),
            Crop.name_hi.label("crop_hi"),
        )
        .join(Mandi, MandiPrice.mandi_id == Mandi.id)
        .join(Crop, MandiPrice.crop_id == Crop.id)
        .where(
            and_(
                MandiPrice.crop_id == crop_id,
                MandiPrice.mandi_id == mandi_id,
                MandiPrice.date >= since,
            )
        )
        .order_by(MandiPrice.date)
    )

    result = await db.execute(stmt)
    rows = result.mappings().all()

    trend = [
        {
            "date": row["date"].isoformat(),
            "modal_price": float(row["modal_price"]) if row["modal_price"] else 0,
            "min_price": float(row["min_price"]) if row["min_price"] else None,
            "max_price": float(row["max_price"]) if row["max_price"] else None,
            "mandi_name": row["mandi_name"],
            "crop_hi": row["crop_hi"],
        }
        for row in rows
    ]

    if trend:
        await cache_set_json(cache_key, trend, ttl=1800)

    return trend


async def get_best_mandi(
    crop_id: int, lat: float, lng: float, db: AsyncSession
) -> list[dict[str, Any]]:
    """
    Return ranked mandis by a composite score: higher price + lower distance.
    Uses Haversine distance. Only mandis with data in last 2 days are considered.
    """
    cache_key = f"best_mandi:{crop_id}:{round(lat, 2)}:{round(lng, 2)}"
    cached = await cache_get_json(cache_key)
    if cached is not None:
        return cached

    since = date.today() - timedelta(days=2)

    stmt = (
        select(
            MandiPrice.modal_price,
            MandiPrice.date,
            Mandi.id.label("mandi_id"),
            Mandi.name.label("mandi_name"),
            Mandi.district,
            Mandi.latitude,
            Mandi.longitude,
        )
        .join(Mandi, MandiPrice.mandi_id == Mandi.id)
        .where(
            and_(
                MandiPrice.crop_id == crop_id,
                MandiPrice.date >= since,
                Mandi.latitude.isnot(None),
                Mandi.longitude.isnot(None),
            )
        )
        .order_by(desc(MandiPrice.date), desc(MandiPrice.modal_price))
    )

    result = await db.execute(stmt)
    rows = result.mappings().all()

    if not rows:
        return []

    # Deduplicate by mandi — keep latest price
    seen_mandis: dict[int, dict] = {}
    for row in rows:
        mid = row["mandi_id"]
        if mid not in seen_mandis:
            seen_mandis[mid] = dict(row)

    # Compute score: normalize price and distance
    candidates = []
    for mid, row in seen_mandis.items():
        distance_km = _haversine_km(lat, lng, float(row["latitude"]), float(row["longitude"]))
        candidates.append(
            {
                "mandi_id": mid,
                "mandi_name": row["mandi_name"],
                "district": row["district"],
                "modal_price": float(row["modal_price"]),
                "date": row["date"].isoformat() if row["date"] else None,
                "distance_km": round(distance_km, 1),
                "latitude": float(row["latitude"]),
                "longitude": float(row["longitude"]),
            }
        )

    if not candidates:
        return []

    max_price = max(c["modal_price"] for c in candidates)
    max_dist = max(c["distance_km"] for c in candidates) or 1.0
    min_price = min(c["modal_price"] for c in candidates)
    price_range = (max_price - min_price) or 1.0

    for c in candidates:
        price_score = (c["modal_price"] - min_price) / price_range  # 0..1 higher=better
        dist_score = 1 - (c["distance_km"] / max_dist)  # 0..1 closer=better
        c["score"] = round(0.6 * price_score + 0.4 * dist_score, 3)

    candidates.sort(key=lambda x: x["score"], reverse=True)

    await cache_set_json(cache_key, candidates, ttl=3600)
    return candidates


async def check_price_alerts(
    crop_id: int, current_price: float, db: AsyncSession
) -> list[dict[str, Any]]:
    """
    Return list of active price alerts that are triggered by current_price.
    Does NOT deactivate them — caller should decide.
    """
    stmt = (
        select(PriceAlert)
        .where(
            and_(
                PriceAlert.crop_id == crop_id,
                PriceAlert.active == True,
            )
        )
    )
    result = await db.execute(stmt)
    alerts = result.scalars().all()

    triggered = []
    for alert in alerts:
        target = float(alert.target_price)
        if alert.direction == "above" and current_price >= target:
            triggered.append(
                {
                    "alert_id": alert.id,
                    "user_id": alert.user_id,
                    "crop_id": alert.crop_id,
                    "target_price": target,
                    "direction": alert.direction,
                    "current_price": current_price,
                }
            )
        elif alert.direction == "below" and current_price <= target:
            triggered.append(
                {
                    "alert_id": alert.id,
                    "user_id": alert.user_id,
                    "crop_id": alert.crop_id,
                    "target_price": target,
                    "direction": alert.direction,
                    "current_price": current_price,
                }
            )

    return triggered
