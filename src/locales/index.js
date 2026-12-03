import 'intl-pluralrules';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import vi from './vi.json';

export const LANGUAGE_STORAGE_KEY = '@fashion-e-commerce-app/language';
export const SUPPORTED_LANGUAGES = ['en', 'vi'];

if (!i18n.isInitialized) {
    i18n.use(initReactI18next).init({
        resources: { en: { translation: en }, vi: { translation: vi } },
        lng: 'en',
        fallbackLng: 'en',
        supportedLngs: SUPPORTED_LANGUAGES,
        interpolation: { escapeValue: false },
        returnNull: false,
        react: { useSuspense: false },
    });
}

export default i18n;
