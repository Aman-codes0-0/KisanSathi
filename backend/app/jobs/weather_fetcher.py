import logging
from datetime import datetime, timezone, timedelta
from sqlalchemy import select
from app.database import AsyncSessionLocal
from app.models.alert import WeatherAlert
from app.models.user import User
from app.services.weather_service import get_weather_alerts, get_forecast
from app.services.notification_service import send_weather_alert_to_district

logger = logging.getLogger(__name__)

DISTRICT_COORDS = {
    "Ballia": (25.7556, 84.1614),
    "Gorakhpur": (26.7606, 83.3732),
    "Varanasi": (25.3176, 82.9739),
    "Azamgarh": (26.0670, 83.1852),
}


async def fetch_and_check_weather_alerts() -> int:
    """Scheduled job to check weather across districts and trigger warnings."""
    created_alerts = 0
    now = datetime.now(timezone.utc)

    async with AsyncSessionLocal() as session:
        try:
            # Get unique districts with users
            users_res = await session.execute(select(User.district).distinct())
            districts = [d for d in users_res.scalars().all() if d]

            # If no users yet, check default pilot districts
            if not districts:
                districts = list(DISTRICT_COORDS.keys())

            for dist in districts:
                coords = DISTRICT_COORDS.get(dist, (25.7556, 84.1614))
                alerts = await get_weather_alerts(coords[0], coords[1], dist)

                for alert in alerts:
                    # Check if similar alert was created recently (last 24 hours)
                    one_day_ago = now - timedelta(hours=24)
                    check = await session.execute(
                        select(WeatherAlert).where(
                            WeatherAlert.location == dist,
                            WeatherAlert.type == alert.get("type", "warning"),
                            WeatherAlert.created_at >= one_day_ago,
                        )
                    )
                    if not check.scalar_one_or_none():
                        new_alert = WeatherAlert(
                            location=dist,
                            type=alert.get("type", "warning"),
                            message=alert.get("message_en", "Weather alert"),
                            message_hi=alert.get("message_hi", "मौसम चेतावनी"),
                            valid_until=now + timedelta(hours=48),
                        )
                        session.add(new_alert)
                        created_alerts += 1

                        # Send SMS to farmers in this district
                        if alert.get("message_hi"):
                            await send_weather_alert_to_district(
                                dist, alert["message_hi"], session
                            )

            await session.commit()
            logger.info(f"Weather alert job completed. {created_alerts} alerts recorded.")
            return created_alerts
        except Exception as e:
            await session.rollback()
            logger.error(f"Error in weather alert job: {e}")
            return 0

