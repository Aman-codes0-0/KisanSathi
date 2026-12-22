import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useSettingsStore } from '../store/settingsStore';

export const SplashPage: React.FC = () => {
  const navigate = useNavigate();
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const { setLanguage } = useSettingsStore();

  const handleLanguageSelect = (lang: 'hindi' | 'bhojpuri') => {
    setLanguage(lang);
    if (isLoggedIn) {
      navigate('/home');
    } else {
      navigate('/login');
    }
  };

  useEffect(() => {
    // If user has already visited and chosen language
    const savedLang = localStorage.getItem('ks_lang');
    if (savedLang) {
      const timer = setTimeout(() => {
        if (isLoggedIn) {
          navigate('/home');
        } else {
          navigate('/login');
        }
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [isLoggedIn, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-kisan-green-dark via-kisan-green to-kisan-mitti flex flex-col justify-between items-center p-6 text-white text-center font-devanagari select-none">
      <div className="w-full pt-16 flex flex-col items-center">
        <div className="w-24 h-24 bg-white/10 rounded-full flex items-center justify-center text-5xl mb-4 shadow-inner border border-white/20 animate-bounce">
          🌾
        </div>
        <h1 className="text-4xl font-extrabold tracking-wide drop-shadow-sm">
          किसान साथी
        </h1>
        <p className="text-kisan-gold font-bold text-lg mt-2 max-w-xs leading-relaxed">
          "सही भाव, सही मौसम, सही सलाह"
        </p>
      </div>

      <div className="w-full max-w-xs space-y-4 pb-12">
        <p className="text-white/90 text-sm font-medium">अपनी भाषा चुनें (Select Language)</p>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => handleLanguageSelect('hindi')}
            className="w-full py-3.5 bg-white text-kisan-green-dark rounded-xl font-bold text-lg shadow-lg active:scale-95 transition-transform"
          >
            हिंदी
          </button>
          <button
            onClick={() => handleLanguageSelect('bhojpuri')}
            className="w-full py-3.5 bg-kisan-gold text-amber-950 rounded-xl font-bold text-lg shadow-lg active:scale-95 transition-transform"
          >
            भोजपुरी
          </button>
        </div>
      </div>
    </div>
  );
};

