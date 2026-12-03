# Localization

The app uses `i18next` with `react-i18next`. English (`en`) is the default and fallback locale; Vietnamese (`vi`) is available in Profile → Settings → Language. The preference is stored in AsyncStorage because it is a non-sensitive user preference. Authentication credentials continue to use SecureStore.

## Add a language

1. Add a locale JSON file under `src/locales/` using the same nested namespaces and keys as `en.json`.
2. Import it in `src/locales/index.js` and add its language code to `SUPPORTED_LANGUAGES` and the i18next resources.
3. Add the language option to the settings selector.
4. Add coverage for locale selection, persistence, plural forms, and representative copy.

## Add translation keys

Use descriptive namespace/key pairs such as `auth.login` or `settings.language`. Add every key to `en.json` and `vi.json`. For dynamic UI, use i18next interpolation (`{{count}}`) and plural suffixes (`_one`, `_other`). Keep server payloads, product names/descriptions, user-generated content, identifiers, and endpoint values out of locale resources. Map backend failures to a localized UI message while retaining safe, useful context where needed.

Use `formatCurrency`, `formatNumber`, and `formatDate` from `src/locales/format.js` for display formatting; do not modify API values before sending them to the backend.
