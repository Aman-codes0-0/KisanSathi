import logging
from datetime import datetime, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.config import settings
from app.models.alert import Notification
from app.models.user import User

logger = logging.getLogger(__name__)


async def send_sms(mobile: str, message: str) -> bool:
    """Send SMS via Twilio if configured, or log to console in dev mode."""
    if (
        settings.twilio_account_sid
        and settings.twilio_auth_token
        and settings.twilio_phone_number
        and settings.environment == "production"
    ):
        try:
            from twilio.rest import Client

            client = Client(settings.twilio_account_sid, settings.twilio_auth_token)
            client.messages.create(
                body=message,
                from_=settings.twilio_phone_number,
                to=f"+91{mobile}" if not mobile.startswith("+") else mobile,
            )
            logger.info(f"SMS successfully sent to {mobile}")
            return True
        except Exception as e:
            logger.error(f"Failed to send Twilio SMS to {mobile}: {e}")
            return False
    else:
        logger.info(f"[SMS DEV MOCK] To: {mobile} | Content: {message}")
        return True


async def record_notification(
    user_id: int, channel: str, message: str, status: str, db: AsyncSession
) -> Notification:
    """Save notification entry in the database."""
    notif = Notification(
        user_id=user_id,
        channel=channel,
        message=message,
        status=status,
        sent_at=datetime.now(timezone.utc) if status == "sent" else None,
    )
    db.add(notif)
    await db.commit()
    await db.refresh(notif)
    return notif


async def send_price_alert_notification(
    user_id: int,
    mobile: str,
    crop_name_hi: str,
    target_price: float,
    current_price: float,
    mandi_name: str,
    direction: str,
    db: AsyncSession,
) -> bool:
    """Notify farmer when price threshold is crossed."""
    direction_text = "ऊपर पहुँच" if direction == "above" else "नीचे आ"
    msg = (
        f"🌾 किसान साथी अलर्ट: {mandi_name} में {crop_name_hi} का भाव "
        f"₹{current_price:,.0f} हो गया है (आपके लक्ष्य ₹{target_price:,.0f} से {direction_text} गया)।"
    )

    success = await send_sms(mobile, msg)
    status = "sent" if success else "failed"
    await record_notification(user_id, "sms", msg, status, db)
    return success


async def send_weather_alert_to_district(
    district: str, alert_message_hi: str, db: AsyncSession
) -> int:
    """Broadcast weather warnings to all farmers in a district."""
    result = await db.execute(select(User).where(User.district.ilike(district)))
    users = result.scalars().all()

    sent_count = 0
    for u in users:
        if u.mobile:
            msg = f"⚠️ किसान साथी मौसम चेतावनी ({district}): {alert_message_hi}"
            success = await send_sms(u.mobile, msg)
            status = "sent" if success else "failed"
            await record_notification(u.id, "sms", msg, status, db)
            if success:
                sent_count += 1

    return sent_count

