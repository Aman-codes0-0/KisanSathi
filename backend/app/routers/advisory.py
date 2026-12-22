import logging
from typing import List, Optional
from fastapi import APIRouter, Depends, Query, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.chat import ChatHistory
from app.models.user import User, UserCrop
from app.models.crop import Crop
from app.utils.auth import get_current_user, security
from app.services.advisory_service import ask_question
from app.services.speech_service import transcribe_audio, synthesize_speech

router = APIRouter(prefix="/advisory", tags=["Advisory Chatbot"])
logger = logging.getLogger(__name__)


class AskQuestionRequest(BaseModel):
    question: Optional[str] = None
    language: str = "hindi"
    audio_base64: Optional[str] = None
    with_audio_response: bool = False


@router.post("/ask")
async def ask_advisory(
    data: AskQuestionRequest,
    db: AsyncSession = Depends(get_db),
    # Optional authentication
):
    """
    Ask a farming question via text or voice (base64 audio).
    Returns an agricultural advisory answer in Hindi with optional audio.
    """
    question_text = data.question

    # If audio provided, transcribe it
    if data.audio_base64 and not question_text:
        question_text = await transcribe_audio(
            data.audio_base64,
            language_code="hi-IN" if data.language == "hindi" else "en-IN",
        )

    if not question_text or not question_text.strip():
        raise HTTPException(
            status_code=400,
            detail="कृपया अपना सवाल बोलें या लिखें।",
        )

    # In dev/public mode, pass default crops
    user_crops = ["गेहूँ", "धान", "आलू"]

    # Call advisory service
    response = await ask_question(
        question=question_text,
        language=data.language,
        user_crops=user_crops,
        db=db,
    )

    answer_text = response.get("answer", "")
    audio_out = None
    if data.with_audio_response and answer_text:
        audio_out = await synthesize_speech(answer_text, language_code="hi-IN")

    return {
        "question": question_text,
        "answer": answer_text,
        "language": response.get("language", data.language),
        "source": response.get("source", "ai"),
        "audio_base64": audio_out,
    }


@router.get("/history")
async def get_chat_history(
    current_user: User = Depends(get_current_user),
    limit: int = Query(20, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
):
    """Get past chat questions and answers for current authenticated farmer."""
    stmt = (
        select(ChatHistory)
        .where(ChatHistory.user_id == current_user.id)
        .order_by(ChatHistory.id.desc())
        .limit(limit)
    )
    result = await db.execute(stmt)
    history = result.scalars().all()
    return [
        {
            "id": h.id,
            "question": h.question,
            "answer": h.answer,
            "language": h.language,
            "created_at": h.created_at.isoformat() if h.created_at else None,
        }
        for h in reversed(history)
    ]


@router.get("/topics")
async def get_quick_topics():
    """Returns quick advisory chip topics in Hindi."""
    return [
        {"id": "sowing", "label": "🌱 बुवाई का समय", "query": "गेहूँ की बुवाई का सही समय और तरीका क्या है?"},
        {"id": "pests", "label": "🐛 कीट व रोग", "query": "फसल में पीले पत्ते और दीमक से बचाव कैसे करें?"},
        {"id": "irrigation", "label": "💧 सिंचाई चक्र", "query": "गेहूँ और धान में पहली सिंचाई कब करनी चाहिए?"},
        {"id": "weather_advice", "label": "🌡️ मौसम सलाह", "query": "आगामी बारिश और पाले से फसल को कैसे बचाएं?"},
        {"id": "fertilizer", "label": "🌾 खाद व पोषण", "query": "जैविक खाद और कंपोस्ट बनाने की विधि बताएं।"},
    ]

