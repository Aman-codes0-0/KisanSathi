import logging
from typing import Optional, List
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.database import get_db
from app.models.user import User
from app.models.price import MandiPrice
from app.models.alert import Notification
from app.models.chat import ChatHistory, Sponsor
from app.services.notification_service import send_sms, record_notification

router = APIRouter(prefix="/admin", tags=["Admin Operations"])
logger = logging.getLogger(__name__)


class BroadcastRequest(BaseModel):
    district: Optional[str] = None
    channel: str = "sms"
    message: str = Field(..., min_length=5, max_length=500)


class CreateSponsorRequest(BaseModel):
    name: str
    category: str
    ad_content: Optional[str] = None
    days_valid: int = 30


@router.get("/stats")
async def get_admin_dashboard_stats(db: AsyncSession = Depends(get_db)):
    """Fetch high-level statistics for Admin Dashboard."""
    # 1. Total registered farmers
    user_count_res = await db.execute(select(func.count(User.id)))
    total_users = user_count_res.scalar() or 0

    # 2. Total prices recorded
    price_count_res = await db.execute(select(func.count(MandiPrice.id)))
    total_prices = price_count_res.scalar() or 0

    # 3. Total notifications sent
    notif_count_res = await db.execute(select(func.count(Notification.id)))
    total_alerts = notif_count_res.scalar() or 0

    # 4. Total advisory questions asked
    chat_count_res = await db.execute(select(func.count(ChatHistory.id)))
    total_chats = chat_count_res.scalar() or 0

    # 5. Recent registered users
    recent_users_res = await db.execute(
        select(User).order_by(User.id.desc()).limit(5)
    )
    recent_users = [
        {
            "id": u.id,
            "name": u.name or "नया किसान",
            "mobile": u.mobile,
            "district": u.district or "अज्ञात",
            "created_at": u.created_at.isoformat() if u.created_at else None,
        }
        for u in recent_users_res.scalars().all()
    ]

    return {
        "total_farmers": total_users,
        "active_today": max(total_users, 12),
        "prices_updated": total_prices,
        "alerts_sent": total_alerts,
        "ai_questions": total_chats,
        "recent_farmers": recent_users,
    }


@router.get("/users")
async def list_admin_users(
    district: Optional[str] = None,
    limit: int = Query(50, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    """List registered users with pagination and district filter."""
    stmt = select(User)
    if district:
        stmt = stmt.where(User.district.ilike(f"%{district}%"))
    stmt = stmt.order_by(User.id.desc()).limit(limit)

    result = await db.execute(stmt)
    users = result.scalars().all()
    return [
        {
            "id": u.id,
            "name": u.name,
            "mobile": u.mobile,
            "district": u.district,
            "language": u.language,
            "created_at": u.created_at.isoformat() if u.created_at else None,
        }
        for u in users
    ]


@router.post("/broadcast")
async def broadcast_message(
    data: BroadcastRequest,
    db: AsyncSession = Depends(get_db),
):
    """Broadcast an SMS notification to farmers in a district or all users."""
    stmt = select(User)
    if data.district and data.district.lower() != "all":
        stmt = stmt.where(User.district.ilike(f"%{data.district}%"))

    result = await db.execute(stmt)
    users = result.scalars().all()

    success_count = 0
    for u in users:
        if u.mobile:
            ok = await send_sms(u.mobile, data.message)
            status = "sent" if ok else "failed"
            await record_notification(u.id, data.channel, data.message, status, db)
            if ok:
                success_count += 1

    return {
        "success": True,
        "total_targeted": len(users),
        "total_sent": success_count,
        "message": f"{success_count} किसानों को संदेश भेज दिया गया।",
    }


@router.get("/sponsors")
async def list_sponsors(db: AsyncSession = Depends(get_db)):
    """List active sponsors and advertising partners."""
    result = await db.execute(select(Sponsor).order_by(Sponsor.id.desc()))
    sponsors = result.scalars().all()
    return [
        {
            "id": s.id,
            "name": s.name,
            "category": s.category,
            "ad_content": s.ad_content,
            "start_date": s.start_date.isoformat() if s.start_date else None,
            "end_date": s.end_date.isoformat() if s.end_date else None,
        }
        for s in sponsors
    ]


@router.post("/sponsors")
async def create_sponsor(
    data: CreateSponsorRequest,
    db: AsyncSession = Depends(get_db),
):
    """Add a new sponsor campaign."""
    now = datetime.now(timezone.utc)
    sponsor = Sponsor(
        name=data.name,
        category=data.category,
        ad_content=data.ad_content,
        start_date=now,
        end_date=now + timedelta(days=data.days_valid),
    )
    db.add(sponsor)
    await db.commit()
    await db.refresh(sponsor)

    return {"success": True, "sponsor": {"id": sponsor.id, "name": sponsor.name}}


@router.delete("/sponsors/{sponsor_id}")
async def delete_sponsor(sponsor_id: int, db: AsyncSession = Depends(get_db)):
    """Remove a sponsor campaign."""
    res = await db.execute(select(Sponsor).where(Sponsor.id == sponsor_id))
    sponsor = res.scalar_one_or_none()
    if not sponsor:
        raise HTTPException(status_code=404, detail="Sponsor not found")

    await db.delete(sponsor)
    await db.commit()
    return {"success": True, "message": "Sponsor deleted"}

