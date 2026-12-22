import logging
from typing import Optional
from fastapi import APIRouter, Query, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from app.database import get_db
from app.models.alert import WeatherAlert
from app.services.weather_service import get_forecast, get_weather_alerts

router = APIRouter(prefix="/weather", tags=["Weather"])
logger = logging.getLogger(__name__)


@router.get("")
async def get_weather_and_forecast(
    lat: float = Query(25.7556, description="Latitude"),
    lng: float = Query(84.1614, description="Longitude"),
    district: Optional[str] = Query("Ballia", description="District name"),
    db: AsyncSession = Depends(get_db),
):
    """
    Get current 5-day weather forecast, active alerts, and farming advisory.
    """
    forecast = await get_forecast(lat=lat, lng=lng)
    alerts = await get_weather_alerts(lat=lat, lng=lng, district=district)

    # Check active stored alerts from database
    db_alerts_stmt = select(WeatherAlert).where(
        WeatherAlert.location.ilike(f"%{district}%")
    ).order_by(WeatherAlert.id.desc()).limit(3)
    db_res = await db.execute(db_alerts_stmt)
    db_alerts = [
        {
            "id": a.id,
            "type": a.type,
            "message_hi": a.message_hi,
            "created_at": a.created_at.isoformat() if a.created_at else None,
        }
        for a in db_res.scalars().all()
    ]

    # Combine alerts
    all_alerts = alerts + [
        {"type": a["type"], "message_hi": a["message_hi"], "severity": "medium"}
        for a in db_alerts
        if not any(x.get("type") == a["type"] for x in alerts)
    ]

    # Generate quick advisory tip
    tip = "मौसम सामान्य है। बुवाई और सिंचाई का कार्य सुचारू रूप से कर सकते हैं।"
    if any(a.get("type") == "heavy_rain" for a in all_alerts):
        tip = "आगामी 48 घंटों में भारी बारिश की संभावना है। खेत से अतिरिक्त पानी निकालने की व्यवस्था रखें और कटी फसल को ढक कर रखें।"
    elif any(a.get("type") == "heat_wave" for a in all_alerts):
        tip = "लू चलने की आशंका है। फसलों में नमी बनाए रखने हेतु शाम के समय हल्की सिंचाई करें।"

    return {
        "district": district,
        "coordinates": {"lat": lat, "lng": lng},
        "forecast": forecast,
        "alerts": all_alerts,
        "farming_tip": tip,
    }


@router.get("/alerts")
async def get_district_weather_alerts(
    district: str = Query(..., description="District name"),
    db: AsyncSession = Depends(get_db),
):
    """Get active weather warnings for a district."""
    result = await db.execute(
        select(WeatherAlert)
        .where(WeatherAlert.location.ilike(f"%{district}%"))
        .order_by(WeatherAlert.id.desc())
        .limit(10)
    )
    alerts = result.scalars().all()
    return [
        {
            "id": a.id,
            "location": a.location,
            "type": a.type,
            "message": a.message,
            "message_hi": a.message_hi,
            "valid_until": a.valid_until.isoformat() if a.valid_until else None,
            "created_at": a.created_at.isoformat() if a.created_at else None,
        }
        for a in alerts
    ]

