import React from 'react';
import { AppBar } from '../components/layout/AppBar';
import { BottomNav } from '../components/layout/BottomNav';
import { WeatherTile } from '../components/WeatherTile';
import { LoadingShimmer } from '../components/LoadingShimmer';
import { useWeather } from '../hooks/useWeather';
import { useAuthStore } from '../store/authStore';
import { HiBell, HiSparkles } from 'react-icons/hi2';

export const WeatherPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const { weather, isLoading } = useWeather();

  const current = weather?.forecast?.[0];

  return (
    <div className="min-h-screen bg-kisan-mitti pb-24 font-devanagari select-none">
      <AppBar
        title="🌤️ मौसम पूर्वानुमान"
        subtitle={`${user?.district || 'बलिया'} ज़िला`}
      />

      <main className="max-w-md mx-auto px-4 pt-4 space-y-4">
        {/* Current Weather Hero */}
        <div className="bg-gradient-to-b from-sky-600 to-sky-700 text-white rounded-3xl p-6 shadow-md text-center">
          <span className="text-6xl my-2 inline-block filter drop-shadow">
            {current?.icon_emoji || '🌤️'}
          </span>
          <h2 className="text-4xl font-extrabold mt-1">
            {current ? `${Math.round(current.temp_max)}°C` : '32°C'}
          </h2>
          <p className="text-lg font-bold text-sky-100 mt-1">
            {current?.weather_desc_hi || 'साफ मौसम'}
          </p>

          <div className="grid grid-cols-3 gap-2 mt-5 pt-4 border-t border-white/20 text-xs">
            <div>
              <p className="text-sky-200">न्यूनतम</p>
              <p className="font-bold text-base">{current ? `${Math.round(current.temp_min)}°C` : '20°C'}</p>
            </div>
            <div>
              <p className="text-sky-200">आर्द्रता</p>
              <p className="font-bold text-base">{current?.humidity || 65}%</p>
            </div>
            <div>
              <p className="text-sky-200">हवा की गति</p>
              <p className="font-bold text-base">{current?.wind_speed || 8} km/h</p>
            </div>
          </div>
        </div>

        {/* Weather Alerts if any */}
        {weather?.alerts && weather.alerts.length > 0 && (
          <div className="bg-amber-500/15 border-2 border-amber-500 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
              <HiBell className="w-5 h-5 text-amber-600 animate-bounce" />
              <span>⚠️ विशेष मौसम चेतावनी</span>
            </div>
            {weather.alerts.map((a, i) => (
              <p key={i} className="text-xs text-amber-900 mt-2 leading-relaxed font-medium">
                {a.message_hi}
              </p>
            ))}
          </div>
        )}

        {/* 5-Day Forecast */}
        <div>
          <h3 className="font-bold text-gray-900 text-base mb-2.5">
            अगले 5 दिनों का मौसम
          </h3>
          {isLoading ? (
            <LoadingShimmer type="card" count={1} />
          ) : (
            <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4">
              {weather?.forecast?.map((day, idx) => (
                <WeatherTile
                  key={day.date}
                  date={day.date}
                  tempMax={day.temp_max}
                  tempMin={day.temp_min}
                  iconEmoji={day.icon_emoji}
                  descHi={day.weather_desc_hi}
                  isToday={idx === 0}
                />
              ))}
            </div>
          )}
        </div>

        {/* Agricultural Advisory Card */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-kisan-sand">
          <div className="flex items-center gap-2 text-kisan-green-dark font-bold text-base mb-2">
            <HiSparkles className="w-5 h-5 text-kisan-gold" />
            <span>मौसम अनुसार कृषि सलाह</span>
          </div>
          <p className="font-devanagari text-sm text-gray-700 leading-relaxed">
            {weather?.farming_tip ||
              'मौसम साफ रहने की संभावना है। गेहूँ और आलू में आवश्यकतानुसार हल्की सिंचाई करें। कीटों की निगरानी रखें।'}
          </p>
        </div>
      </main>

      <BottomNav />
    </div>
  );
};

