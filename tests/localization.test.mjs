import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import i18next from 'i18next';
import {
    restoreLanguage,
    setAppLanguage,
    LANGUAGE_STORAGE_KEY,
} from '../src/locales/languageLogic.mjs';

const en = JSON.parse(await readFile(new URL('../src/locales/en.json', import.meta.url), 'utf8'));
const vi = JSON.parse(await readFile(new URL('../src/locales/vi.json', import.meta.url), 'utf8'));
const i18n = i18next.createInstance();
await i18n.init({
    resources: { en: { translation: en }, vi: { translation: vi } },
    lng: 'en',
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
});

function memoryStorage(initial = {}) {
    const values = new Map(Object.entries(initial));
    return {
        getItem: async (key) => values.get(key) ?? null,
        setItem: async (key, value) => values.set(key, value),
    };
}

test('English is the default locale and representative UI copy is translated', () => {
    assert.equal(i18n.language, 'en');
    assert.equal(i18n.t('settings.title'), 'Settings');
    assert.equal(i18n.t('auth.login'), 'Sign in');
});

test('language selection changes locale and persists the selection', async () => {
    const storage = memoryStorage();
    await setAppLanguage(i18n, 'vi', storage);
    assert.equal(i18n.language, 'vi');
    assert.equal(i18n.t('settings.title'), 'Cài đặt');
    assert.equal(await storage.getItem(LANGUAGE_STORAGE_KEY), 'vi');
    assert.equal(await restoreLanguage(i18n, storage), 'vi');
});

test('missing Vietnamese keys fall back to English', async () => {
    i18n.addResource('en', 'translation', 'fallbackProbe', 'English fallback');
    await i18n.changeLanguage('vi');
    assert.equal(i18n.t('fallbackProbe'), 'English fallback');
});

test('stored unknown locale falls back to English', async () => {
    const storage = memoryStorage({ [LANGUAGE_STORAGE_KEY]: 'fr' });
    assert.equal(await restoreLanguage(i18n, storage), 'en');
    assert.equal(i18n.t('settings.title'), 'Settings');
});

test('interpolation and plural forms work in both locales', async () => {
    await i18n.changeLanguage('en');
    assert.equal(i18n.t('settings.version', { version: '2.3' }), 'Version 2.3');
    assert.equal(i18n.t('common.itemCount', { count: 1 }), '1 item');
    assert.equal(i18n.t('common.itemCount', { count: 3 }), '3 items');
    await i18n.changeLanguage('vi');
    assert.equal(i18n.t('common.itemCount', { count: 3 }), '3 mặt hàng');
});
