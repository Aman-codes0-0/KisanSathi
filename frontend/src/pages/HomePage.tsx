import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AppBar } from '../components/layout/AppBar';
import { BottomNav } from '../components/layout/BottomNav';
import { PriceCard } from '../components/PriceCard';
import { VoiceFAB } from '../components/VoiceFAB';
import { LoadingShimmer } from '../components/LoadingShimmer';
import { useAuthStore } from '../store/authStore';
import { usePrices } from '../hooks/usePrices';
import { useWeather } from '../hooks/useWeather';
import { useVoice } from '../hooks/useVoice';
import { HiBell } from 'react-icons/hi2';
import { MandiPriceItem } from '../services/priceService';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { prices, isLoading: pricesLoading, selectedCrop } = usePrices();
  const { weather } = useWeather();

  const { voiceState, startListening, stopListening } = useVoice({
    onTranscript: (text) => {
      navigate('/advisory', { state: { initialQuery: text } });
    },
  });

  const handleVoiceToggle = () => {
    if (voiceState === 'idle') {
      startListening();
    } else {
      stopListening();
    }
  };

  const todayWeather = weather?.forecast?.[0];

  return (
    <div className="min-h-screen bg-kisan-mitti pb-28 font-devanagari select-none">
      <AppBar
        title="🌾 किसान साथी"
        subtitle={`${user?.district || 'बलिया'} • उत्तर प्रदेश`}
      />

      <main className="max-w-md mx-auto px-4 pt-4 space-y-4">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-kisan-green-dark to-kisan-green text-white rounded-3xl p-5 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-white/80 text-xs font-medium">आज का दिन शुभ हो</p>
              <h2 className="text-2xl font-bold mt-0.5">
                नमस्ते, {user?.name || 'किसान भाई'}! 👋
              </h2>
            </div>
            <span className="text-3xl">🌾</span>
          </div>

          {/* Quick weather strip */}
          <div className="mt-4 pt-3 border-t border-white/15 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="text-xl">{todayWeather?.icon_emoji || '🌤️'}</span>
              <span>
                {todayWeather
                  ? `${Math.round(todayWeather.temp_max)}°C • ${todayWeather.weather_desc_hi}`
                  : '32°C • साफ मौसम'}
              </span>
            </div>
            <button
              onClick={() => navigate('/weather')}
              className="text-kisan-gold font-bold hover:underline flex items-center gap-1"
            >
              विस्तार से ➔
            </button>
          </div>
        </div>

        {/* Weather alert banner if active */}
        {weather?.alerts && weather.alerts.length > 0 && (
          <div
            onClick={() => navigate('/weather')}
            className="bg-amber-100/90 border-l-4 border-amber-500 rounded-r-2xl p-3.5 shadow-sm cursor-pointer"
          >
            <div className="flex items-center gap-2 text-amber-900 font-bold text-xs">
              <HiBell className="w-4 h-4 text-amber-600" />
              <span>मौसम चेतावनी ({user?.district || 'बलिया'})</span>
            </div>
            <p className="text-xs text-amber-800 mt-1 line-clamp-2">
              {weather.alerts[0].message_hi}
            </p>
          </div>
        )}

        {/* Quick Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => navigate('/prices')}
            className="bg-white p-3.5 rounded-2xl border border-kisan-sand shadow-sm text-left flex items-center justify-between active:scale-98 transition-transform"
          >
            <div>
              <p className="text-[11px] text-gray-500 font-medium">आज का भाव</p>
              <h4 className="font-bold text-sm text-gray-900 mt-0.5">मंडी भाव देखें</h4>
            </div>
            <span className="text-2xl">💰</span>
          </button>

          <button
            onClick={() => navigate('/advisory')}
            className="bg-white p-3.5 rounded-2xl border border-kisan-sand shadow-sm text-left flex items-center justify-between active:scale-98 transition-transform"
          >
            <div>
              <p className="text-[11px] text-gray-500 font-medium">AI विशेषज्ञ</p>
              <h4 className="font-bold text-sm text-gray-900 mt-0.5">सलाह पूछें</h4>
            </div>
            <span className="text-2xl">🤖</span>
          </button>
        </div>

        {/* Today's Mandi Prices */}
        <div className="pt-2">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-gray-900 text-lg">
              मंडी भाव — {selectedCrop?.name_hi || 'गेहूँ'}
            </h3>
            <button
              onClick={() => navigate('/prices')}
              className="text-xs font-bold text-kisan-green hover:underline"
            >
              सभी फसलें ➔
            </button>
          </div>

          {pricesLoading ? (
            <LoadingShimmer count={2} />
          ) : prices.length > 0 ? (
            <div className="space-y-3">
              {prices.map((p: MandiPriceItem, idx: number) => (
                <PriceCard
                  key={p.id || idx}
                  cropId={Number(selectedCrop?.id || 1)}
                  cropEmoji={p.emoji || selectedCrop?.emoji || '🌾'}
                  cropNameHi={p.crop_hi || selectedCrop?.name_hi || 'गेहूँ'}
                  mandiName={p.mandi_name}
                  price={Number(p.modal_price)}
                  priceChange={idx === 0 ? 30 : idx === 1 ? -15 : 0}
                  isBest={idx === 0}
                  distanceKm={p.distance_km || (idx + 1) * 8}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-6 text-center text-gray-500 text-sm border border-kisan-sand">
              आज के भाव अभी अपडेट हो रहे हैं।
            </div>
          )}
        </div>
      </main>

      <VoiceFAB state={voiceState} onToggle={handleVoiceToggle} />
      <BottomNav />
    </div>
  );
};
