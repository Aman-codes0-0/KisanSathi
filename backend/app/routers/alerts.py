import logging
from typing import List, Optional
from decimal import Decimal
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from app.database import get_db
from app.models.price import PriceAlert
from app.models.crop import Crop
from app.models.user import User
from app.utils.auth import get_current_user

router = APIRouter(prefix="/alerts", tags=["Price Alerts"])
logger = logging.getLogger(__name__)


class CreatePriceAlertRequest(BaseModel):
    crop_id: int
    target_price: float = Field(..., gt=0, description="Target price in ₹/quintal")
    direction: str = Field(..., pattern=r"^(above|below)$", description="'above' or 'below'")


class UpdatePriceAlertRequest(BaseModel):
    active: Optional[bool] = None
    target_price: Optional[float] = None
    direction: Optional[str] = None


@router.post("/price")
async def create_price_alert(
    data: CreatePriceAlertRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Set a new price alert threshold for a crop."""
    # Verify crop exists
    crop_res = await db.execute(select(Crop).where(Crop.id == data.crop_id))
    crop = crop_res.scalar_one_or_none()
    if not crop:
        raise HTTPException(status_code=404, detail="फसल नहीं मिली")

    alert = PriceAlert(
        user_id=current_user.id,
        crop_id=data.crop_id,
        target_price=Decimal(str(data.target_price)),
        direction=data.direction,
        active=True,
    )
    db.add(alert)
    await db.commit()
    await db.refresh(alert)

    return {
        "success": True,
        "message": f"{crop.name_hi} के लिए भाव अलर्ट सेट कर दिया गया है।",
        "alert": {
            "id": alert.id,
            "crop_id": alert.crop_id,
            "crop_name_hi": crop.name_hi,
            "crop_emoji": crop.emoji,
            "target_price": float(alert.target_price),
            "direction": alert.direction,
            "active": alert.active,
        },
    }


@router.get("")
async def get_my_alerts(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """List all price alerts set by the current farmer."""
    stmt = (
        select(PriceAlert, Crop)
        .join(Crop, PriceAlert.crop_id == Crop.id)
        .where(PriceAlert.user_id == current_user.id)
        .order_by(PriceAlert.id.desc())
    )
    result = await db.execute(stmt)
    rows = result.all()

    alerts_list = []
    for alert, crop in rows:
        alerts_list.append(
            {
                "id": alert.id,
                "crop_id": alert.crop_id,
                "crop_name_hi": crop.name_hi,
                "crop_name_en": crop.name_en,
                "crop_emoji": crop.emoji,
                "target_price": float(alert.target_price),
                "direction": alert.direction,
                "active": alert.active,
            }
        )

    return alerts_list


@router.put("/{alert_id}")
async def update_alert(
    alert_id: int,
    data: UpdatePriceAlertRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Toggle active state or update threshold of an alert."""
    stmt = select(PriceAlert).where(
        and_(PriceAlert.id == alert_id, PriceAlert.user_id == current_user.id)
    )
    result = await db.execute(stmt)
    alert = result.scalar_one_or_none()

    if not alert:
        raise HTTPException(status_code=404, detail="अलर्ट नहीं मिला")

    if data.active is not None:
        alert.active = data.active
    if data.target_price is not None:
        alert.target_price = Decimal(str(data.target_price))
    if data.direction is not None:
        alert.direction = data.direction

    await db.commit()
    await db.refresh(alert)

    return {"success": True, "message": "अलर्ट अपडेट हो गया।", "active": alert.active}


@router.delete("/{alert_id}")
async def delete_alert(
    alert_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a price alert."""
    stmt = select(PriceAlert).where(
        and_(PriceAlert.id == alert_id, PriceAlert.user_id == current_user.id)
    )
    result = await db.execute(stmt)
    alert = result.scalar_one_or_none()

    if not alert:
        raise HTTPException(status_code=404, detail="अलर्ट नहीं मिला")

    await db.delete(alert)
    await db.commit()

    return {"success": True, "message": "अलर्ट हटा दिया गया है।"}

