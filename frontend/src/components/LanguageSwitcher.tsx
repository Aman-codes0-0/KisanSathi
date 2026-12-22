import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSettingsStore } from '../store/settingsStore';

export const LanguageSwitcher: React.FC = () => {
  const { i18n } = useTranslation();
  const { language, setLanguage } = useSettingsStore();

  const handleSelect = (lang: 'hindi' | 'bhojpuri') => {
    setLanguage(lang);
    i18n.changeLanguage(lang);
  };

  return (
    <div className="flex bg-white rounded-xl p-1 border border-kisan-sand shadow-sm">
      <button
        onClick={() => handleSelect('hindi')}
        className={`flex-1 py-2 px-3 rounded-lg font-devanagari text-sm font-bold transition-colors ${
          language === 'hindi'
            ? 'bg-kisan-green text-white shadow-sm'
            : 'text-gray-600 hover:text-gray-900'
        }`}
      >
        हिंदी
      </button>
      <button
        onClick={() => handleSelect('bhojpuri')}
        className={`flex-1 py-2 px-3 rounded-lg font-devanagari text-sm font-bold transition-colors ${
          language === 'bhojpuri'
            ? 'bg-kisan-green text-white shadow-sm'
            : 'text-gray-600 hover:text-gray-900'
        }`}
      >
        भोजपुरी
      </button>
    </div>
  );
};

