import random
import logging
from app.utils.cache import cache_set, cache_get, cache_delete
from app.config import settings

logger = logging.getLogger(__name__)


def generate_otp() -> str:
    return str(random.randint(100000, 999999))


async def send_otp(mobile: str) -> str:
    has_twilio = bool(
        settings.twilio_account_sid
        and settings.twilio_auth_token
        and settings.twilio_phone_number
        and settings.environment == "production"
    )
    # Match the demo UI prompt "(टेस्ट OTP: 123456)" when SMS gateway is not configured
    otp = generate_otp() if has_twilio else "123456"
    key = f"otp:{mobile}"
    await cache_set(key, otp, ttl=300)  # 5 minutes

    if has_twilio:
        try:
            from twilio.rest import Client
            client = Client(settings.twilio_account_sid, settings.twilio_auth_token)
            client.messages.create(
                body=f"किसान साथी OTP: {otp} (5 मिनट में expire होगा)",
                from_=settings.twilio_phone_number,
                to=f"+91{mobile}",
            )
            logger.info(f"OTP sent via SMS to {mobile}")
        except Exception as e:
            logger.error(f"Twilio SMS failed: {e}")
    else:
        logger.info(f"[DEMO/DEV MODE] OTP for {mobile}: {otp}")

    return otp


async def verify_otp(mobile: str, otp: str) -> bool:
    key = f"otp:{mobile}"
    stored_otp = await cache_get(key)
    if stored_otp and stored_otp == otp:
        await cache_delete(key)
        return True
    return False
