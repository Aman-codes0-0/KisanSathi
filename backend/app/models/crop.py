from sqlalchemy import Column, Integer, String
from sqlalchemy.orm import relationship
from app.database import Base


class Crop(Base):
    __tablename__ = "crops"

    id = Column(Integer, primary_key=True, index=True)
    name_en = Column(String(100), nullable=False)
    name_hi = Column(String(100), nullable=False)
    emoji = Column(String(10), default="🌾")
    category = Column(String(50), default="grain")  # grain, vegetable, cash_crop

    user_crops = relationship("UserCrop", back_populates="crop")
    mandi_prices = relationship("MandiPrice", back_populates="crop")
    price_alerts = relationship("PriceAlert", back_populates="crop")

    def __repr__(self):
        return f"<Crop {self.name_en} ({self.name_hi})>"
