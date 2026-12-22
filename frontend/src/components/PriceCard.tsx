import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HiArrowTrendingUp, HiArrowTrendingDown, HiStar } from 'react-icons/hi2';
import { formatPrice, formatPriceChange } from '../utils/formatPrice';

interface PriceCardProps {
  cropId?: number;
  cropEmoji?: string;
  cropNameHi: string;
  mandiName: string;
  price: number;
  priceChange?: number;
  unit?: string;
  isBest?: boolean;
  distanceKm?: number;
  onClick?: () => void;
}

export const PriceCard: React.FC<PriceCardProps> = ({
  cropId = 1,
  cropEmoji = '🌾',
  cropNameHi,
  mandiName,
  price,
  priceChange = 0,
  unit = 'क्विंटल',
  isBest = false,
  distanceKm,
  onClick,
}) => {
  const navigate = useNavigate();
  const change = formatPriceChange(priceChange);

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      navigate(`/prices/${cropId}`);
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`bg-white rounded-2xl p-4 shadow-sm border transition-all active:scale-[0.98] cursor-pointer hover:shadow-md ${
        isBest
          ? 'border-kisan-gold ring-1 ring-kisan-gold/40'
          : 'border-kisan-sand'
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2.5">
          <span className="text-3xl filter drop-shadow-sm">{cropEmoji}</span>
          <div>
            <h3 className="font-devanagari font-bold text-gray-900 text-lg leading-tight">
              {cropNameHi}
            </h3>
            <p className="font-devanagari text-xs text-gray-500 font-medium">
              {mandiName} {distanceKm ? `• ${distanceKm} km` : ''}
            </p>
          </div>
        </div>

        {isBest && (
          <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 text-xs px-2.5 py-1 rounded-full font-devanagari font-bold border border-amber-300">
            <HiStar className="w-3.5 h-3.5 text-amber-600" />
            बेस्ट मंडी
          </span>
        )}
      </div>

      <div className="flex items-baseline justify-between mt-3 pt-2 border-t border-gray-100">
        <div>
          <span className="font-devanagari font-extrabold text-2xl text-gray-900">
            {formatPrice(price)}
          </span>
          <span className="font-devanagari text-xs text-gray-500 ml-1">
            /{unit}
          </span>
        </div>

        <div
          className={`flex items-center gap-1 font-devanagari text-sm font-bold ${
            change.isPositive
              ? 'text-kisan-green'
              : change.isNeutral
              ? 'text-gray-500'
              : 'text-kisan-orange'
          }`}
        >
          {change.isPositive ? (
            <HiArrowTrendingUp className="w-4 h-4 text-kisan-green" />
          ) : change.isNeutral ? null : (
            <HiArrowTrendingDown className="w-4 h-4 text-kisan-orange" />
          )}
          <span>{change.text}</span>
        </div>
      </div>
    </div>
  );
};

