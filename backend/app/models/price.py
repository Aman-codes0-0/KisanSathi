from sqlalchemy import Column, Integer, Numeric, Date, String, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class MandiPrice(Base):
    __tablename__ = "mandi_prices"

    id = Column(Integer, primary_key=True, index=True)
    mandi_id = Column(Integer, ForeignKey("mandis.id", ondelete="CASCADE"), nullable=False, index=True)
    crop_id = Column(Integer, ForeignKey("crops.id", ondelete="CASCADE"), nullable=False, index=True)
    date = Column(Date, nullable=False, index=True)
    min_price = Column(Numeric(10, 2), nullable=True)
    max_price = Column(Numeric(10, 2), nullable=True)
    modal_price = Column(Numeric(10, 2), nullable=False)
    unit = Column(String(20), default="quintal")

    mandi = relationship("Mandi", back_populates="prices")
    crop = relationship("Crop", back_populates="mandi_prices")


class PriceAlert(Base):
    __tablename__ = "price_alerts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    crop_id = Column(Integer, ForeignKey("crops.id", ondelete="CASCADE"), nullable=False)
    target_price = Column(Numeric(10, 2), nullable=False)
    direction = Column(String(10), nullable=False)  # 'above' or 'below'
    active = Column(Boolean, default=True)

    user = relationship("User", back_populates="price_alerts")
    crop = relationship("Crop", back_populates="price_alerts")
