import asyncio
import os
import logging
import glob
from typing import Any

import httpx
from sqlalchemy import desc, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.models.crop import Crop
from app.models.mandi import Mandi
from app.models.price import MandiPrice

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Knowledge-base loader
# ---------------------------------------------------------------------------

_knowledge_base: dict[str, str] = {}


def _load_knowledge_base() -> None:
    """Load all Markdown files from knowledge_base/crops/ at startup."""
    global _knowledge_base
    candidate_dirs = [
        os.path.normpath(os.path.join(os.path.dirname(__file__), "..", "..", "..", "knowledge_base", "crops")),
        os.path.normpath(os.path.join(os.path.dirname(__file__), "..", "..", "knowledge_base", "crops")),
        os.path.normpath(os.path.join(os.getcwd(), "knowledge_base", "crops")),
    ]

    base_dir = None
    for d in candidate_dirs:
        if os.path.isdir(d):
            base_dir = d
            break

    if not base_dir:
        logger.warning("Knowledge base directory not found in candidate locations.")
        return

    for filepath in glob.glob(os.path.join(base_dir, "*.md")):
        crop_name = os.path.splitext(os.path.basename(filepath))[0]
        try:
            with open(filepath, encoding="utf-8") as f:
                _knowledge_base[crop_name] = f.read()
            logger.info(f"Loaded knowledge base: {crop_name}")
        except Exception as e:
            logger.error(f"Failed to load {filepath}: {e}")


# Load at module import time
_load_knowledge_base()


# ---------------------------------------------------------------------------
# Safety keywords (pesticide / chemical dose questions)
# ---------------------------------------------------------------------------

_CHEMICAL_KEYWORDS = [
    "कितना डालें", "मात्रा", "dose", "डोज़", "कितनी मात्रा",
    "कीटनाशक", "pesticide", "herbicide", "खरपतवारनाशक",
    "दवाई कितनी", "spray karo", "स्प्रे करो", "रसायन",
]

_EXPERT_REFERRAL_HI = (
    "🙏 आपका सवाल कृषि रसायन या कीटनाशक की मात्रा से जुड़ा है। "
    "सही जानकारी के लिए कृपया अपने नजदीकी कृषि विज्ञान केंद्र (KVK) "
    "या जिला कृषि अधिकारी से संपर्क करें। "
    "गलत मात्रा से फसल, मिट्टी और स्वास्थ्य को नुकसान हो सकता है।"
)

_FALLBACK_RESPONSES_HI = [
    "🌾 किसान साथी में आपका स्वागत है! खेती से जुड़ी जानकारी के लिए प्रश्न पूछें।",
    "मुझे खेद है, अभी AI सेवा उपलब्ध नहीं है। कृपया बाद में पुनः प्रयास करें।",
    "आप अपने जिले के कृषि विज्ञान केंद्र से भी जानकारी ले सकते हैं।",
]


def _is_chemical_question(question: str) -> bool:
    q_lower = question.lower()
    return any(kw in q_lower for kw in _CHEMICAL_KEYWORDS)


def _build_context(user_crops: list[str]) -> str:
    """Build RAG context from knowledge base filtered by user's crops."""
    context_parts = []

    # Map Hindi crop names to knowledge base keys
    crop_map = {
        "गेहूँ": "wheat",
        "गेहूं": "wheat",
        "धान": "rice",
        "चावल": "rice",
        "आलू": "potato",
    }

    loaded_crops = set()
    for crop_hi in user_crops:
        kb_key = crop_map.get(crop_hi)
        if kb_key and kb_key in _knowledge_base:
            context_parts.append(_knowledge_base[kb_key])
            loaded_crops.add(kb_key)

    # If no specific crop matched, include all available knowledge
    if not context_parts:
        for key, content in _knowledge_base.items():
            context_parts.append(content)

    return "\n\n---\n\n".join(context_parts[:3])  # Cap to 3 articles to stay within token limits


async def _build_mandi_price_context(db: AsyncSession | None) -> str:
    """Fetch latest mandi prices from DB so AI advisory can answer mandi rate queries."""
    if db is None:
        return ""
    try:
        latest_date = (await db.execute(select(func.max(MandiPrice.date)))).scalar_one_or_none()
        if not latest_date:
            return ""

        stmt = (
            select(
                Crop.name_hi,
                Crop.name_en,
                Mandi.name,
                Mandi.district,
                MandiPrice.min_price,
                MandiPrice.max_price,
                MandiPrice.modal_price,
                MandiPrice.unit,
            )
            .join(Crop, MandiPrice.crop_id == Crop.id)
            .join(Mandi, MandiPrice.mandi_id == Mandi.id)
            .where(MandiPrice.date == latest_date)
            .order_by(Crop.id, Mandi.id)
            .limit(40)
        )
        rows = (await db.execute(stmt)).all()
        if not rows:
            return ""

        lines = [f"ताज़ा मंडी भाव (दिनांक: {latest_date.isoformat()}):"]
        for crop_hi, crop_en, mandi_name, district, min_p, max_p, modal_p, unit in rows:
            low_p = int(min_p if min_p is not None else modal_p)
            high_p = int(max_p if max_p is not None else modal_p)
            lines.append(
                f"- {crop_hi} ({crop_en}) | {mandi_name} ({district}): "
                f"मॉडल ₹{int(modal_p)}, न्यूनतम ₹{low_p}, अधिकतम ₹{high_p} प्रति {unit or 'क्विंटल'}"
            )
        return "\n".join(lines)
    except Exception as e:
        logger.warning(f"Failed to load mandi price context: {e}")
        return ""


async def ask_question(
    question: str,
    language: str,
    user_crops: list[str],
    db: AsyncSession,
) -> dict[str, Any]:
    """
    Answer a farming question using Gemini with RAG from the knowledge base.
    Returns {answer: str, language: str, source: str}
    """
    is_chem = _is_chemical_question(question)

    # Build RAG context + live mandi prices from DB
    context = _build_context(user_crops)
    mandi_context = await _build_mandi_price_context(db)

    if not settings.gemini_api_key:
        logger.warning("GEMINI_API_KEY not set — returning fallback response")
        fallback = (
            "किसान भाई, आपका प्रश्न समझ में आया। "
            "अभी AI सेवा उपलब्ध नहीं है। "
            "कृपया अपने नजदीकी KVK (कृषि विज्ञान केंद्र) से संपर्क करें।"
        )
        return {"answer": fallback, "language": "hindi", "source": "fallback"}

    try:
        lang_instruction = (
            "हिंदी में उत्तर दें।" if language in ("hindi", "hi") else "Please answer in English."
        )

        system_prompt = f"""तुम किसान साथी हो — भारतीय किसानों के लिए एक AI सहायक।
तुम्हारा काम है किसानों को खेती, फसल, मौसम और मंडी भाव के बारे में सरल, व्यावहारिक सलाह देना।

नियम:
1. {lang_instruction}
2. बिल्कुल अपने देसी कृषि मित्र की तरह सरल, आत्मीय और बोलचाल की भाषा में बात करो।
3. कभी भी "डेटाबेस", "ज्ञान-आधार", "Knowledge Base", "सिस्टम" या "मॉडल" जैसे तकनीकी शब्द मत बोलो। अगर किसी मंडी या फसल का भाव न मिले, तो स्वाभाविक रूप से कहो कि अभी किन मंडियों/फसलों का ताज़ा भाव उपलब्ध है।
4. Markdown तारांकन (`**` या `*`), हैशटैग (`#`), या ज्यादा इमोजी का उपयोग मत करो — साफ छोटे वाक्यों और संख्याओं (1., 2., 3.) में लिखो ताकि सुनने में भी अच्छा लगे।
5. अगर किसान क्षेत्रफल (बीघा, एकड़, हेक्टेयर) के हिसाब से बीज की मात्रा, खाद (यूरिया/DAP/NPK), या बुवाई की दूरी पूछे, तो हेक्टेयर, एकड़ और यूपी के बीघा (1 हेक्टेयर ≈ 2.47 एकड़ ≈ 4 पक्का बीघा) के हिसाब से साफ गणना करके बताओ।
6. अगर किसान फसल रोग, कीट या दवा/स्प्रे की मात्रा पूछे, तो मानक कृषि (ICAR/KVK) अनुशंसित दवा का नाम, पानी में घोल की मात्रा (प्रति लीटर / प्रति एकड़ या बीघा) और छिड़काव का तरीका बताओ।
7. अगर किसान मंडी भाव पूछे, तो नीचे दिए ताज़ा मंडी भाव से सटीक रुपये प्रति क्विंटल भाव बताओ।
8. नीचे दी गई फसल जानकारी को प्राथमिकता दो, और अन्य फसलों या विषयों के लिए अपने विश्वसनीय भारतीय कृषि ज्ञान का उपयोग करो।
9. उत्तर संक्षिप्त, व्यावहारिक और 220 शब्दों के अंदर रखो।

ताज़ा मंडी भाव:
{mandi_context or "अभी मंडी भाव उपलब्ध नहीं हैं।"}

फसल संदर्भ जानकारी:
{context}
"""

        user_message = f"किसान का प्रश्न: {question}"

        candidate_models = []
        for m in (
            settings.gemini_model,
            "gemini-3.5-flash-lite",
            "gemini-flash-lite-latest",
            "gemini-3.5-flash",
            "gemini-flash-latest",
        ):
            if m and m not in candidate_models:
                candidate_models.append(m)

        payload = {
            "systemInstruction": {"parts": [{"text": system_prompt}]},
            "contents": [{"role": "user", "parts": [{"text": user_message}]}],
            "generationConfig": {"temperature": 0.3, "maxOutputTokens": 700},
            "safetySettings": [
                {"category": "HARM_CATEGORY_HARASSMENT", "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
                {"category": "HARM_CATEGORY_HATE_SPEECH", "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
                {"category": "HARM_CATEGORY_SEXUALLY_EXPLICIT", "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
                {"category": "HARM_CATEGORY_DANGEROUS_CONTENT", "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
            ],
        }

        headers = {
            "Content-Type": "application/json",
            "x-goog-api-key": settings.gemini_api_key,
        }

        answer_text = ""
        last_error: str | None = None
        async with httpx.AsyncClient(timeout=12.0) as client:
            for idx, model_name in enumerate(candidate_models):
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent"
                resp = await client.post(url, headers=headers, json=payload)
                if resp.status_code == 200:
                    data = resp.json()
                    parts = (
                        data.get("candidates", [{}])[0]
                        .get("content", {})
                        .get("parts", [])
                    )
                    answer_text = "".join(p.get("text", "") for p in parts).strip()
                    break

                last_error = f"HTTP {resp.status_code}: {resp.text[:300]}"
                logger.warning(f"Gemini model '{model_name}' failed: {last_error}")
                if resp.status_code not in (404, 429, 500, 503):
                    break
                if idx < len(candidate_models) - 1:
                    await asyncio.sleep(0.6)

        if not answer_text and last_error:
            raise RuntimeError(last_error)

        answer = answer_text or _FALLBACK_RESPONSES_HI[1]
        if is_chem and answer_text:
            answer += "\n\nसावधानी: छिड़काव से पहले पैकेट पर लिखी विधि जरूर पढ़ें और जरूरत पड़ने पर नजदीकी कृषि विज्ञान केंद्र से सलाह लें।"
        return {"answer": answer, "language": language, "source": "gemini"}

    except Exception as e:
        logger.error(f"Gemini API error: {e}")
        return {
            "answer": (
                "🌾 माफ करें, अभी जवाब देने में समस्या आ रही है। "
                "कृपया थोड़ी देर बाद पुनः प्रयास करें।"
            ),
            "language": "hindi",
            "source": "error_fallback",
        }


def get_quick_topics() -> list[dict[str, str]]:
    """Return a curated list of quick-tap advisory topics in Hindi."""
    return [
        {"id": "wheat_sowing", "label": "गेहूँ बुवाई का सही समय", "crop": "wheat"},
        {"id": "rice_pest", "label": "धान में कीट से बचाव", "crop": "rice"},
        {"id": "potato_blight", "label": "आलू में झुलसा रोग", "crop": "potato"},
        {"id": "irrigation", "label": "सिंचाई कब करें?", "crop": "general"},
        {"id": "msp_info", "label": "MSP क्या है?", "crop": "general"},
        {"id": "weather_farming", "label": "मौसम के अनुसार खेती", "crop": "general"},
        {"id": "soil_health", "label": "मिट्टी की जाँच कैसे करें", "crop": "general"},
        {"id": "organic_farming", "label": "जैविक खेती की जानकारी", "crop": "general"},
        {"id": "market_tips", "label": "फसल कब बेचें?", "crop": "general"},
        {"id": "storage", "label": "फसल भंडारण के तरीके", "crop": "general"},
    ]
