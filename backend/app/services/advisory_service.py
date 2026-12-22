import asyncio
import os
import logging
import glob
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings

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
    # Safety check first
    if _is_chemical_question(question):
        return {
            "answer": _EXPERT_REFERRAL_HI,
            "language": "hindi",
            "source": "safety_filter",
        }

    # Build RAG context
    context = _build_context(user_crops)

    if not settings.gemini_api_key:
        logger.warning("GEMINI_API_KEY not set — returning fallback response")
        fallback = (
            "किसान भाई, आपका प्रश्न समझ में आया। "
            "अभी AI सेवा उपलब्ध नहीं है। "
            "कृपया अपने नजदीकी KVK (कृषि विज्ञान केंद्र) से संपर्क करें।"
        )
        return {"answer": fallback, "language": "hindi", "source": "fallback"}

    try:
        import google.generativeai as genai

        genai.configure(api_key=settings.gemini_api_key, transport="rest")

        lang_instruction = (
            "हिंदी में उत्तर दें।" if language in ("hindi", "hi") else "Please answer in English."
        )

        system_prompt = f"""तुम किसान साथी हो — भारतीय किसानों के लिए एक AI सहायक।
तुम्हारा काम है किसानों को खेती, फसल, मौसम और मंडी भाव के बारे में सरल, व्यावहारिक सलाह देना।

नियम:
1. {lang_instruction}
2. सरल और स्पष्ट भाषा का उपयोग करो जो गाँव का किसान समझ सके।
3. कीटनाशक या रसायन की मात्रा/dose मत बताओ — विशेषज्ञ से मिलने की सलाह दो।
4. केवल नीचे दिए ज्ञान-आधार (Knowledge Base) का उपयोग करो। अनुमान मत लगाओ।
5. अगर जवाब नहीं पता तो ईमानदारी से कहो।
6. उत्तर 200 शब्दों से अधिक न हो।

ज्ञान-आधार (Knowledge Base):
{context}
"""

        user_message = f"किसान का प्रश्न: {question}"

        candidate_models = []
        for m in (settings.gemini_model, "gemini-flash-latest", "gemini-2.5-flash", "gemini-2.0-flash"):
            if m and m not in candidate_models:
                candidate_models.append(m)

        def _call_model(model_name: str):
            model = genai.GenerativeModel(model_name)
            return model.generate_content(
                [system_prompt, user_message],
                generation_config=genai.GenerationConfig(
                    temperature=0.3,
                    max_output_tokens=512,
                ),
                safety_settings=[
                    {"category": "HARM_CATEGORY_HARASSMENT", "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
                    {"category": "HARM_CATEGORY_HATE_SPEECH", "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
                    {"category": "HARM_CATEGORY_SEXUALLY_EXPLICIT", "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
                    {"category": "HARM_CATEGORY_DANGEROUS_CONTENT", "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
                ],
                request_options={"timeout": 12},
            )

        response = None
        last_error: Exception | None = None
        for model_name in candidate_models:
            try:
                response = await asyncio.to_thread(_call_model, model_name)
                break
            except Exception as model_err:
                last_error = model_err
                err_msg = str(model_err).lower()
                logger.warning(f"Gemini model '{model_name}' failed: {model_err}")
                if "404" not in err_msg and "not found" not in err_msg:
                    break

        if response is None:
            raise last_error or RuntimeError("All Gemini models failed")

        answer = response.text.strip() if response.text else _FALLBACK_RESPONSES_HI[1]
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
