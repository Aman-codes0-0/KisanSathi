import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { AppBar } from '../components/layout/AppBar';
import { BottomNav } from '../components/layout/BottomNav';
import { ChatBubble } from '../components/ChatBubble';
import { useAdvisory } from '../hooks/useAdvisory';
import { useVoice } from '../hooks/useVoice';
import { HiPaperAirplane, HiMicrophone, HiStop } from 'react-icons/hi2';

export const AdvisoryPage: React.FC = () => {
  const location = useLocation();
  const { messages, topics, isLoading, sendMessage } = useAdvisory();
  const [inputText, setInputText] = useState('');
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const handledInitialQueryRef = useRef<string | null>(null);

  const { voiceState, startListening, stopListening, speakText, stopSpeaking } = useVoice({
    onTranscript: async (text) => {
      setInputText('');
      const answer = await sendMessage(text);
      if (answer) {
        speakText(answer);
      }
    },
  });

  // Handle incoming initialQuery from VoiceFAB on home page
  useEffect(() => {
    const state = location.state as { initialQuery?: string } | null;
    if (state?.initialQuery && handledInitialQueryRef.current !== state.initialQuery) {
      handledInitialQueryRef.current = state.initialQuery;
      sendMessage(state.initialQuery).then((answer) => {
        if (answer) {
          speakText(answer);
        }
      });
    }
  }, [location.state, sendMessage, speakText]);

  // Auto scroll to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    sendMessage(inputText);
    setInputText('');
  };

  const handleTopicClick = (query: string) => {
    sendMessage(query);
  };

  const handleVoiceToggle = () => {
    if (voiceState === 'speaking') {
      stopSpeaking();
    } else if (voiceState === 'idle') {
      startListening();
    } else {
      stopListening();
    }
  };

  return (
    <div className="min-h-screen bg-kisan-mitti flex flex-col font-devanagari select-none">
      <AppBar title="🤖 किसान सलाहकार" subtitle="AI व ICAR कृषि सलाह" />

      {/* Quick Topic Chips */}
      <div className="bg-white border-b border-kisan-sand py-2 px-4 shadow-sm">
        <div className="flex gap-2 overflow-x-auto scrollbar-hide max-w-md mx-auto">
          {topics.map((t) => (
            <button
              key={t.id}
              onClick={() => handleTopicClick(t.query)}
              className="px-3 py-1.5 bg-green-50 text-kisan-green-dark border border-green-200 rounded-full text-xs font-semibold whitespace-nowrap active:bg-green-100 transition-colors"
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Messages List Area */}
      <main className="flex-1 overflow-y-auto px-4 py-4 max-w-md mx-auto w-full pb-36">
        {messages.map((m) => (
          <ChatBubble
            key={m.id}
            message={m.text}
            sender={m.sender}
            time={m.time}
            onSpeak={speakText}
          />
        ))}

        {isLoading && (
          <div className="flex justify-start mb-3">
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-kisan-sand flex items-center gap-2">
              <span className="text-sm">🤖</span>
              <span className="text-xs text-gray-500 font-bold animate-pulse">
                किसान साथी सोच रहा है...
              </span>
            </div>
          </div>
        )}

        <div ref={chatBottomRef} />
      </main>

      {/* Input Box Fixed Area */}
      <div className="fixed bottom-16 left-0 right-0 bg-white border-t border-kisan-sand p-3 z-30">
        <form
          onSubmit={handleSend}
          className="max-w-md mx-auto flex items-center gap-2"
        >
          <button
            type="button"
            onClick={handleVoiceToggle}
            className={`p-3 rounded-2xl transition-all shadow-sm ${
              voiceState === 'listening'
                ? 'bg-red-500 text-white animate-pulse'
                : voiceState === 'speaking'
                ? 'bg-amber-500 text-white'
                : 'bg-kisan-green text-white hover:bg-kisan-green-dark'
            }`}
            aria-label="Mic"
          >
            {voiceState === 'listening' || voiceState === 'speaking' ? (
              <HiStop className="w-5 h-5" />
            ) : (
              <HiMicrophone className="w-5 h-5" />
            )}
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              voiceState === 'listening'
                ? 'बोलिए... सुन रहा हूँ'
                : 'फसल संबंधी सवाल यहाँ लिखें...'
            }
            className="flex-1 px-4 py-3 rounded-2xl border border-kisan-sand focus:border-kisan-green outline-none text-sm text-gray-900 bg-gray-50"
          />

          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="p-3 bg-kisan-green disabled:bg-gray-200 text-white rounded-2xl shadow-sm transition-transform active:scale-95"
            aria-label="Send"
          >
            <HiPaperAirplane className="w-5 h-5" />
          </button>
        </form>
      </div>

      <BottomNav />
    </div>
  );
};

