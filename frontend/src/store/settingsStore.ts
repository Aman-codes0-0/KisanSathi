import { create } from 'zustand';
import i18next from 'i18next';

type Language = 'hindi' | 'bhojpuri';

interface SettingsState {
  language: Language;
  notificationsEnabled: boolean;
  setLanguage: (lang: Language) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
}

const savedLanguage = (localStorage.getItem('ks_language') as Language) || 'hindi';

export const useSettingsStore = create<SettingsState>((set) => ({
  language: savedLanguage,
  notificationsEnabled: localStorage.getItem('ks_notifications') === 'true',

  setLanguage: (lang: Language) => {
    localStorage.setItem('ks_language', lang);
    const i18nLang = lang === 'bhojpuri' ? 'bho' : 'hi';
    i18next.changeLanguage(i18nLang);
    set({ language: lang });
  },

  setNotificationsEnabled: (enabled: boolean) => {
    localStorage.setItem('ks_notifications', String(enabled));
    set({ notificationsEnabled: enabled });
  },
}));
