import logging
from datetime import datetime, timezone
from typing import Any

import httpx

from app.config import settings
from app.utils.cache import cache_get_json, cache_set_json

logger = logging.getLogger(__name__)

# Simple English → Hindi translation dictionary for weather descriptions
_WEATHER_HI: dict[str, str] = {
    "clear sky": "साफ आकाश",
    "few clouds": "थोड़े बादल",
    "scattered clouds": "बिखरे बादल",
    "broken clouds": "टूटे बादल",
    "overcast clouds": "घने बादल",
    "light rain": "हल्की बारिश",
    "moderate rain": "मध्यम बारिश",
    "heavy intensity rain": "भारी बारिश",
    "very heavy rain": "अति भारी बारिश",
    "extreme rain": "अत्यधिक बारिश",
    "freezing rain": "जमा देने वाली बारिश",
    "light intensity shower rain": "हल्की बौछारें",
    "shower rain": "बौछारें",
    "heavy intensity shower rain": "भारी बौछारें",
    "thunderstorm": "आंधी-तूफान",
    "thunderstorm with light rain": "हल्की बारिश के साथ तूफान",
    "thunderstorm with heavy rain": "भारी बारिश के साथ तूफान",
    "light snow": "हल्की बर्फबारी",
    "snow": "बर्फबारी",
    "mist": "कोहरा",
    "smoke": "धुआँ",
    "haze": "धुंध",
    "fog": "घना कोहरा",
    "dust": "धूल",
    "drizzle": "बूंदाबांदी",
    "light intensity drizzle": "हल्की बूंदाबांदी",
}

_WEATHER_EMOJI: dict[str, str] = {
    "clear sky": "☀️",
    "few clouds": "🌤️",
    "scattered clouds": "⛅",
    "broken clouds": "🌥️",
    "overcast clouds": "☁️",
    "light rain": "🌦️",
    "moderate rain": "🌧️",
    "heavy intensity rain": "🌧️",
    "thunderstorm": "⛈️",
    "mist": "🌫️",
    "fog": "🌫️",
    "haze": "🌫️",
    "drizzle": "🌦️",
    "snow": "❄️",
}


def _translate_weather(desc: str) -> str:
    """Translate English weather description to Hindi."""
    desc_lower = desc.lower()
    return _WEATHER_HI.get(desc_lower, desc)


def _weather_emoji(desc: str) -> str:
    return _WEATHER_EMOJI.get(desc.lower(), "🌡️")


async def get_forecast(lat: float, lng: float) -> list[dict[str, Any]]:
    """
    Fetch 5-day / 3-hour forecast from OpenWeatherMap and aggregate to daily summaries.
    Returns list of up to 5 daily dicts.
    """
    cache_key = f"weather:forecast:{round(lat, 2)}:{round(lng, 2)}"
    cached = await cache_get_json(cache_key)
    if cached is not None:
        return cached

    if not settings.openweather_api_key:
        logger.warning("OPENWEATHER_API_KEY not configured — returning mock forecast")
        return _mock_forecast()

    url = "https://api.openweathermap.org/data/2.5/forecast"
    params = {
        "lat": lat,
        "lon": lng,
        "appid": settings.openweather_api_key,
        "units": "metric",
        "lang": "en",
        "cnt": 40,
    }

    try:
        async with httpx.AsyncClient(timeout=10) as client:
            resp = await client.get(url, params=params)
            resp.raise_for_status()
            data = resp.json()
    except Exception as e:
        logger.error(f"OpenWeatherMap API failed: {e}")
        return _mock_forecast()

    # Aggregate 3-hour slots into daily summaries
    daily: dict[str, dict] = {}
    for item in data.get("list", []):
        dt = datetime.fromtimestamp(item["dt"], tz=timezone.utc)
        day_key = dt.strftime("%Y-%m-%d")
        temp = item["main"]["temp"]
        humidity = item["main"]["humidity"]
        wind_speed = item["wind"]["speed"]
        rain_mm = item.get("rain", {}).get("3h", 0.0)
        desc = item["weather"][0]["description"] if item.get("weather") else "clear sky"

        if day_key not in daily:
            daily[day_key] = {
                "date": day_key,
                "temps": [],
                "humidities": [],
                "wind_speeds": [],
                "rain_total": 0.0,
                "descriptions": [],
            }

        daily[day_key]["temps"].append(temp)
        daily[day_key]["humidities"].append(humidity)
        daily[day_key]["wind_speeds"].append(wind_speed)
        daily[day_key]["rain_total"] += rain_mm
        daily[day_key]["descriptions"].append(desc)

    result = []
    for day_key, d in sorted(daily.items())[:5]:
        temps = d["temps"]
        most_common_desc = max(set(d["descriptions"]), key=d["descriptions"].count)
        summary = {
            "date": d["date"],
            "temp_max": round(max(temps), 1),
            "temp_min": round(min(temps), 1),
            "weather_desc": most_common_desc,
            "weather_desc_hi": _translate_weather(most_common_desc),
            "icon_emoji": _weather_emoji(most_common_desc),
            "humidity": round(sum(d["humidities"]) / len(d["humidities"]), 1),
            "wind_speed": round(sum(d["wind_speeds"]) / len(d["wind_speeds"]), 1),
            "rain_mm": round(d["rain_total"], 1),
        }
        result.append(summary)

    await cache_set_json(cache_key, result, ttl=10800)  # 3 hours
    return result


async def get_weather_alerts(
    lat: float, lng: float, district: str
) -> list[dict[str, Any]]:
    """
    Analyse forecast and return Hindi alert messages for extreme weather.
    Thresholds: heavy_rain (>50mm/day), heat_wave (>42°C), frost (<2°C).
    """
    forecast = await get_forecast(lat, lng)
    alerts = []

    for day in forecast:
        date_str = day["date"]
        rain = day.get("rain_mm", 0)
        temp_max = day.get("temp_max", 25)
        temp_min = day.get("temp_min", 15)

        if rain > 50:
            alerts.append(
                {
                    "type": "heavy_rain",
                    "date": date_str,
                    "district": district,
                    "message_hi": (
                        f"⚠️ भारी वर्षा चेतावनी ({district}): {date_str} को {rain:.0f} मिमी वर्षा की संभावना। "
                        f"फसल को जलभराव से बचाएं, कटाई टाल दें।"
                    ),
                    "severity": "high" if rain > 100 else "medium",
                }
            )

        if temp_max > 42:
            alerts.append(
                {
                    "type": "heat_wave",
                    "date": date_str,
                    "district": district,
                    "message_hi": (
                        f"🌡️ लू की चेतावनी ({district}): {date_str} को अधिकतम तापमान {temp_max}°C। "
                        f"दोपहर में खेत में काम न करें, फसल में सिंचाई करें।"
                    ),
                    "severity": "high",
                }
            )

        if temp_min < 2:
            alerts.append(
                {
                    "type": "frost",
                    "date": date_str,
                    "district": district,
                    "message_hi": (
                        f"❄️ पाला चेतावनी ({district}): {date_str} को न्यूनतम तापमान {temp_min}°C। "
                        f"रात को खेत में हल्की सिंचाई करें और धुआँ जलाएं।"
                    ),
                    "severity": "high",
                }
            )

    return alerts


def _mock_forecast() -> list[dict[str, Any]]:
    """Return realistic mock forecast for Eastern UP when API is unavailable."""
    from datetime import date, timedelta

    today = date.today()
    return [
        {
            "date": (today + timedelta(days=i)).isoformat(),
            "temp_max": 32 - i,
            "temp_min": 18 + i,
            "weather_desc": "few clouds" if i % 2 == 0 else "light rain",
            "weather_desc_hi": "थोड़े बादल" if i % 2 == 0 else "हल्की बारिश",
            "icon_emoji": "🌤️" if i % 2 == 0 else "🌦️",
            "humidity": 65 + i * 2,
            "wind_speed": 8.5,
            "rain_mm": 0 if i % 2 == 0 else 12.5,
        }
        for i in range(5)
    ]
