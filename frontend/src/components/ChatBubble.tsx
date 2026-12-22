import React from 'react';
import { HiSpeakerWave } from 'react-icons/hi2';

interface ChatBubbleProps {
  message: string;
  sender: 'ai' | 'user';
  time?: string;
  onSpeak?: (text: string) => void;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({
  message,
  sender,
  time,
  onSpeak,
}) => {
  const isAI = sender === 'ai';

  return (
    <div className={`flex w-full mb-3.5 ${isAI ? 'justify-start' : 'justify-end'}`}>
      <div
        className={`max-w-[85%] rounded-2xl p-4 shadow-sm border ${
          isAI
            ? 'bg-[#E8F5E9] border-green-200 text-gray-900 rounded-tl-sm'
            : 'bg-white border-kisan-green-light text-gray-900 rounded-tr-sm'
        }`}
      >
        <div className="flex items-center gap-1.5 mb-1">
          <span className="text-sm">{isAI ? '🤖 किसान साथी' : '👨‍🌾 आप'}</span>
        </div>

        <p className="font-devanagari text-base leading-relaxed whitespace-pre-line">
          {message}
        </p>

        <div className="flex items-center justify-between mt-2 pt-1 border-t border-black/5 text-[11px] text-gray-500 font-devanagari">
          <span>{time}</span>
          {isAI && onSpeak && (
            <button
              onClick={() => onSpeak(message)}
              className="flex items-center gap-1 text-kisan-green font-bold hover:underline"
              aria-label="Listen"
            >
              <HiSpeakerWave className="w-4 h-4" />
              <span>सुनें</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

