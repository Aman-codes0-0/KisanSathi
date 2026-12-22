import React from 'react';

interface CropChipProps {
  emoji?: string;
  nameHi: string;
  selected?: boolean;
  onClick?: () => void;
}

export const CropChip: React.FC<CropChipProps> = ({
  emoji = '🌾',
  nameHi,
  selected = false,
  onClick,
}) => {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full font-devanagari text-sm font-semibold transition-all active:scale-95 min-h-[44px] whitespace-nowrap border ${
        selected
          ? 'bg-kisan-green text-white border-kisan-green-dark shadow-sm'
          : 'bg-white text-gray-700 border-kisan-sand hover:border-gray-400'
      }`}
    >
      <span className="text-base">{emoji}</span>
      <span>{nameHi}</span>
    </button>
  );
};

