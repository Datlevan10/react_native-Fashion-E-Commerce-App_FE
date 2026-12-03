export const LANGUAGE_STORAGE_KEY = '@fashion-e-commerce-app/language';
export const SUPPORTED_LANGUAGES = ['en', 'vi'];

export async function restoreLanguage(i18n, storage) {
    try {
        const stored = await storage.getItem(LANGUAGE_STORAGE_KEY);
        const language = SUPPORTED_LANGUAGES.includes(stored) ? stored : 'en';
        await i18n.changeLanguage(language);
        return language;
    } catch {
        await i18n.changeLanguage('en');
        return 'en';
    }
}

export async function setAppLanguage(i18n, language, storage) {
    if (!SUPPORTED_LANGUAGES.includes(language)) throw new Error('Unsupported language');
    await i18n.changeLanguage(language);
    await storage.setItem(LANGUAGE_STORAGE_KEY, language);
    return language;
}
