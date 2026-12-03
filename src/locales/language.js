import i18n from './index';
import { restoreLanguage as restore, setAppLanguage as set } from './languageLogic.mjs';

export { LANGUAGE_STORAGE_KEY, SUPPORTED_LANGUAGES } from './languageLogic.mjs';
export const restoreLanguage = (storage) => restore(i18n, storage);
export const setAppLanguage = (language, storage) => set(i18n, language, storage);
