import React from 'react';
import { HiArrowTrendingUp, HiArrowTrendingDown, HiStar } from 'react-icons/hi2';
import { formatPrice, formatPriceChange } from '../utils/formatPrice';

interface MandiListItemProps {
  mandiName: string;
  district: string;
  modalPrice: number;
  minPrice?: number;
  maxPrice?: number;
  priceChange?: number;
  isBest?: boolean;
  distanceKm?: number;
}

export const MandiListItem: React.FC<MandiListItemProps> = ({
  mandiName,
  district,
  modalPrice,
  minPrice,
  maxPrice,
  priceChange = 0,
  isBest = false,
  distanceKm,
}) => {
  const change = formatPriceChange(priceChange);

  return (
    <div
      className={`bg-white rounded-xl p-3.5 flex items-center justify-between border shadow-sm ${
        isBest
          ? 'border-kisan-gold bg-amber-50/30 ring-1 ring-kisan-gold/30'
          : 'border-kisan-sand'
      }`}
    >
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <h4 className="font-devanagari font-bold text-gray-900 text-base">
            {mandiName}
          </h4>
          {isBest && (
            <span className="bg-amber-100 text-amber-900 text-[10px] px-2 py-0.5 rounded-full font-devanagari font-bold flex items-center gap-0.5">
              <HiStar className="w-3 h-3 text-amber-600" />
              बेस्ट
            </span>
          )}
        </div>
        <p className="font-devanagari text-xs text-gray-500 mt-0.5">
          {district} {distanceKm ? `• ${distanceKm} किमी` : ''}
          {minPrice && maxPrice ? ` • ₹${minPrice}-₹${maxPrice}` : ''}
        </p>
      </div>

      <div className="text-right">
        <div className="font-devanagari font-bold text-lg text-gray-900">
          {formatPrice(modalPrice)}
        </div>
        <div
          className={`flex items-center justify-end gap-1 font-devanagari text-xs font-semibold ${
            change.isPositive
              ? 'text-kisan-green'
              : change.isNeutral
              ? 'text-gray-400'
              : 'text-kisan-orange'
          }`}
        >
          {change.isPositive ? (
            <HiArrowTrendingUp className="w-3.5 h-3.5" />
          ) : change.isNeutral ? null : (
            <HiArrowTrendingDown className="w-3.5 h-3.5" />
          )}
          <span>{change.text}</span>
        </div>
      </div>
    </div>
  );
};

