import { useTranslation } from 'react-i18next';
import { useAppStore } from '../store/useAppStore.js'; // Relative path for ESM

export function useLanguage() {
  const { i18n } = useTranslation();
  const { language, setLanguage: setStoreLanguage } = useAppStore();

  const changeLanguage = (lang: 'vi' | 'en') => {
    i18n.changeLanguage(lang);
    setStoreLanguage(lang);
  };

  return {
    language,
    changeLanguage,
    t: i18n.t.bind(i18n),
  };
}
