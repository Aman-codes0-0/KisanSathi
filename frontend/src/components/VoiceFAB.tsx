import React from 'react';
import { HiMicrophone, HiStop, HiSpeakerWave } from 'react-icons/hi2';
import { VoiceState } from '../hooks/useVoice';

interface VoiceFABProps {
  state: VoiceState;
  onToggle: () => void;
  label?: string;
}

export const VoiceFAB: React.FC<VoiceFABProps> = ({
  state,
  onToggle,
  label,
}) => {
  return (
    <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center pointer-events-auto">
      {/* Ripple Animation Rings when listening */}
      {state === 'listening' && (
        <>
          <span className="absolute inset-0 w-16 h-16 rounded-full bg-red-400 opacity-75 animate-ping pointer-events-none" />
          <span className="absolute -inset-2 w-20 h-20 rounded-full bg-red-300 opacity-40 animate-ping delay-200 pointer-events-none" />
        </>
      )}

      <button
        onClick={onToggle}
        className={`relative w-16 h-16 rounded-full shadow-xl flex items-center justify-center transition-all duration-200 active:scale-95 border-2 ${
          state === 'idle'
            ? 'bg-kisan-green border-kisan-green-dark text-white hover:bg-kisan-green-dark'
            : state === 'listening'
            ? 'bg-red-500 border-red-700 text-white animate-pulse'
            : state === 'speaking'
            ? 'bg-kisan-gold border-amber-600 text-white'
            : 'bg-gray-400 border-gray-600 text-white'
        }`}
        aria-label="Voice input"
      >
        {state === 'idle' && <HiMicrophone className="w-8 h-8" />}
        {state === 'listening' && <HiStop className="w-8 h-8" />}
        {state === 'speaking' && <HiSpeakerWave className="w-8 h-8 animate-bounce" />}
        {state === 'processing' && (
          <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
        )}
      </button>

      <span className="mt-1.5 font-devanagari text-xs font-bold text-gray-800 bg-white/95 px-3 py-0.5 rounded-full shadow border border-kisan-sand whitespace-nowrap">
        {state === 'idle' && (label || 'बोलकर पूछें')}
        {state === 'listening' && 'सुन रहा हूँ... बोलिए'}
        {state === 'processing' && 'सोच रहा हूँ...'}
        {state === 'speaking' && 'उत्तर सुनिए...'}
      </span>
    </div>
  );
};

