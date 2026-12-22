import React from 'react';
import { getDayNameHi, formatDateHi } from '../utils/formatPrice';

interface WeatherTileProps {
  date: string;
  tempMax: number;
  tempMin: number;
  iconEmoji: string;
  descHi: string;
  isToday?: boolean;
}

export const WeatherTile: React.FC<WeatherTileProps> = ({
  date,
  tempMax,
  tempMin,
  iconEmoji,
  descHi,
  isToday = false,
}) => {
  const dayName = isToday ? 'आज' : getDayNameHi(date);
  const dateFormatted = formatDateHi(date);

  return (
    <div
      className={`flex flex-col items-center justify-between p-3 rounded-2xl min-w-[76px] shadow-sm border transition-all ${
        isToday
          ? 'bg-kisan-green text-white border-kisan-green-dark shadow-md'
          : 'bg-white text-gray-800 border-kisan-sand'
      }`}
    >
      <span
        className={`font-devanagari text-xs font-bold ${
          isToday ? 'text-white' : 'text-gray-600'
        }`}
      >
        {dayName}
      </span>
      <span
        className={`font-devanagari text-[10px] ${
          isToday ? 'text-white/80' : 'text-gray-400'
        }`}
      >
        {dateFormatted}
      </span>

      <span className="text-3xl my-2 filter drop-shadow-sm">{iconEmoji}</span>

      <div className="font-devanagari text-center">
        <div className="font-bold text-sm leading-tight">
          {Math.round(tempMax)}°
        </div>
        <div
          className={`text-xs ${isToday ? 'text-white/70' : 'text-gray-400'}`}
        >
          {Math.round(tempMin)}°
        </div>
      </div>

      <span
        className={`font-devanagari text-[10px] text-center mt-1 truncate max-w-[70px] ${
          isToday ? 'text-white/90 font-medium' : 'text-gray-500'
        }`}
      >
        {descHi}
      </span>
    </div>
  );
};

