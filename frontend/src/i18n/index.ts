import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import hi from './hi.json';
import bho from './bho.json';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      hindi: { translation: hi },
      bhojpuri: { translation: bho },
    },
    lng: localStorage.getItem('ks_lang') || 'hindi',
    fallbackLng: 'hindi',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;

