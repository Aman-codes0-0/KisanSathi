import React from 'react';
import { HiTrash } from 'react-icons/hi2';
import { formatPrice } from '../utils/formatPrice';

interface AlertCardProps {
  id: number;
  cropEmoji?: string;
  cropNameHi: string;
  targetPrice: number;
  direction: string;
  active: boolean;
  onToggleActive: (id: number, currentActive: boolean) => void;
  onDelete: (id: number) => void;
}

export const AlertCard: React.FC<AlertCardProps> = ({
  id,
  cropEmoji = '🌾',
  cropNameHi,
  targetPrice,
  direction,
  active,
  onToggleActive,
  onDelete,
}) => {
  const directionText = direction === 'above' ? 'से ऊपर जाए' : 'से नीचे आए';

  return (
    <div
      className={`bg-white rounded-2xl p-4 shadow-sm border transition-all ${
        active ? 'border-kisan-green/60' : 'border-gray-200 opacity-60'
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="text-2xl">{cropEmoji}</span>
          <div>
            <h4 className="font-devanagari font-bold text-gray-900 text-base">
              {cropNameHi}
            </h4>
            <p className="font-devanagari text-xs text-gray-500">
              भाव {formatPrice(targetPrice)} {directionText}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Active switch toggle */}
          <button
            onClick={() => onToggleActive(id, active)}
            className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
              active ? 'bg-kisan-green' : 'bg-gray-300'
            }`}
            aria-label="Toggle Alert"
          >
            <div
              className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                active ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>

          <button
            onClick={() => onDelete(id)}
            className="p-1.5 text-gray-400 hover:text-red-600 transition-colors"
            aria-label="Delete Alert"
          >
            <HiTrash className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

