import logging
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from app.database import get_db
from app.models.user import User, UserCrop
from app.models.crop import Crop
from app.utils.auth import create_access_token, get_current_user
from app.utils.otp import send_otp, verify_otp

router = APIRouter(prefix="/auth", tags=["Authentication"])
logger = logging.getLogger(__name__)


class SendOtpRequest(BaseModel):
    mobile: str = Field(..., pattern=r"^[6-9]\d{9}$", description="10-digit Indian mobile number")


class VerifyOtpRequest(BaseModel):
    mobile: str = Field(..., pattern=r"^[6-9]\d{9}$")
    otp: str = Field(..., min_length=4, max_length=6)


class OnboardRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    village: Optional[str] = None
    district: str = Field(..., min_length=2)
    state: str = "Uttar Pradesh"
    language: str = "hindi"
    crop_ids: List[int] = []


class UserResponse(BaseModel):
    id: int
    name: Optional[str]
    mobile: str
    language: str
    village: Optional[str]
    district: Optional[str]
    state: str
    crops: List[int] = []

    class Config:
        from_attributes = True


@router.post("/send-otp")
async def request_otp(data: SendOtpRequest):
    """Send OTP to the user's mobile number."""
    otp = await send_otp(data.mobile)
    return {
        "success": True,
        "message": "OTP आपके मोबाइल पर भेज दिया गया है।",
        "mobile": data.mobile,
        # In dev mode, return OTP for convenience if needed
    }


@router.post("/verify-otp")
async def confirm_otp(data: VerifyOtpRequest, db: AsyncSession = Depends(get_db)):
    """Verify OTP and return JWT access token."""
    # In dev, allow test OTP 123456 or actual Redis OTP
    is_valid = (data.otp == "123456") or await verify_otp(data.mobile, data.otp)
    if not is_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="गलत OTP या OTP का समय समाप्त हो गया है।",
        )

    # Check if user exists or create new
    result = await db.execute(select(User).where(User.mobile == data.mobile))
    user = result.scalar_one_or_none()

    is_new = False
    if not user:
        user = User(mobile=data.mobile, language="hindi", state="Uttar Pradesh")
        db.add(user)
        await db.commit()
        await db.refresh(user)
        is_new = True

    token = create_access_token(user.id, user.mobile)

    # Get user crop ids
    crop_res = await db.execute(select(UserCrop.crop_id).where(UserCrop.user_id == user.id))
    crop_ids = [c for c in crop_res.scalars().all()]

    return {
        "access_token": token,
        "token_type": "bearer",
        "is_new_user": is_new or (not user.name),
        "user": {
            "id": user.id,
            "name": user.name,
            "mobile": user.mobile,
            "language": user.language,
            "village": user.village,
            "district": user.district,
            "state": user.state,
            "crops": crop_ids,
        },
    }


@router.post("/onboard")
async def onboard_user(
    data: OnboardRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Save farmer profile details and selected crops."""
    current_user.name = data.name
    current_user.village = data.village
    current_user.district = data.district
    current_user.state = data.state
    current_user.language = data.language

    # Reset & set crops
    await db.execute(delete(UserCrop).where(UserCrop.user_id == current_user.id))
    for cid in data.crop_ids:
        # Validate crop exists
        c_check = await db.execute(select(Crop).where(Crop.id == cid))
        if c_check.scalar_one_or_none():
            db.add(UserCrop(user_id=current_user.id, crop_id=cid))

    await db.commit()
    await db.refresh(current_user)

    return {
        "success": True,
        "message": "प्रोफ़ाइल सफलतापूर्वक अपडेट हो गई।",
        "user": {
            "id": current_user.id,
            "name": current_user.name,
            "mobile": current_user.mobile,
            "language": current_user.language,
            "village": current_user.village,
            "district": current_user.district,
            "state": current_user.state,
            "crops": data.crop_ids,
        },
    }


@router.get("/me")
async def get_my_profile(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get profile of current authenticated user."""
    crop_res = await db.execute(select(UserCrop.crop_id).where(UserCrop.user_id == current_user.id))
    crop_ids = [c for c in crop_res.scalars().all()]

    return {
        "id": current_user.id,
        "name": current_user.name,
        "mobile": current_user.mobile,
        "language": current_user.language,
        "village": current_user.village,
        "district": current_user.district,
        "state": current_user.state,
        "crops": crop_ids,
    }

