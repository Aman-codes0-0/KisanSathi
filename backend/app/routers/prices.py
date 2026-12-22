import logging
from typing import List, Optional
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.crop import Crop
from app.models.mandi import Mandi
from app.services.price_service import get_prices, get_price_trend, get_best_mandi

router = APIRouter(prefix="/prices", tags=["Mandi Prices"])
logger = logging.getLogger(__name__)


@router.get("/crops")
async def list_crops(db: AsyncSession = Depends(get_db)):
    """List all supported crops with Hindi and English names and emojis."""
    result = await db.execute(select(Crop).order_by(Crop.id))
    crops = result.scalars().all()
    return [
        {
            "id": c.id,
            "name_en": c.name_en,
            "name_hi": c.name_hi,
            "emoji": c.emoji or "🌾",
            "category": c.category,
        }
        for c in crops
    ]


@router.get("")
async def get_mandi_prices(
    crop_hi: Optional[str] = Query(None, description="Crop name in Hindi, e.g. गेहूँ"),
    district: Optional[str] = Query("Ballia", description="District name"),
    crop_id: Optional[int] = Query(None, description="Crop ID"),
    db: AsyncSession = Depends(get_db),
):
    """Get today's mandi prices for selected crop and district."""
    # If crop_id provided instead of crop_hi, look up Hindi name
    if not crop_hi and crop_id:
        c_res = await db.execute(select(Crop).where(Crop.id == crop_id))
        crop_obj = c_res.scalar_one_or_none()
        if crop_obj:
            crop_hi = crop_obj.name_hi

    if not crop_hi:
        crop_hi = "गेहूँ"

    prices = await get_prices(crop_name_hi=crop_hi, district=district, db=db)
    return {
        "crop_hi": crop_hi,
        "district": district,
        "total_mandis": len(prices),
        "prices": prices,
    }


@router.get("/trend")
async def get_historical_trend(
    crop_id: int = Query(..., description="Crop ID"),
    mandi_id: int = Query(..., description="Mandi ID"),
    days: int = Query(30, ge=7, le=90, description="Trend days window"),
    db: AsyncSession = Depends(get_db),
):
    """Get price trend data points for chart visualization."""
    trend = await get_price_trend(crop_id=crop_id, mandi_id=mandi_id, days=days, db=db)
    return {
        "crop_id": crop_id,
        "mandi_id": mandi_id,
        "days": days,
        "data": trend,
    }


@router.get("/best-mandi")
async def get_best_mandi_recommendation(
    crop_id: int = Query(..., description="Crop ID"),
    lat: float = Query(..., description="Farmer Latitude"),
    lng: float = Query(..., description="Farmer Longitude"),
    db: AsyncSession = Depends(get_db),
):
    """Rank nearby mandis based on highest modal price and shortest distance."""
    ranked = await get_best_mandi(crop_id=crop_id, lat=lat, lng=lng, db=db)
    return {
        "crop_id": crop_id,
        "user_location": {"lat": lat, "lng": lng},
        "ranked_mandis": ranked,
    }


@router.get("/mandis")
async def list_mandis(
    district: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
):
    """List available mandis with coordinates."""
    stmt = select(Mandi)
    if district:
        stmt = stmt.where(Mandi.district.ilike(f"%{district}%"))
    stmt = stmt.order_by(Mandi.name)

    result = await db.execute(stmt)
    mandis = result.scalars().all()
    return [
        {
            "id": m.id,
            "name": m.name,
            "district": m.district,
            "state": m.state,
            "latitude": float(m.latitude) if m.latitude else None,
            "longitude": float(m.longitude) if m.longitude else None,
        }
        for m in mandis
    ]

