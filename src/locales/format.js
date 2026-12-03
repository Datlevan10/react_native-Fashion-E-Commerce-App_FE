import i18n from './index';

export function formatNumber(value, language = i18n.language) {
    return new Intl.NumberFormat(language === 'vi' ? 'vi-VN' : 'en-US').format(value);
}

export function formatCurrency(value, currency = 'VND', language = i18n.language) {
    return new Intl.NumberFormat(language === 'vi' ? 'vi-VN' : 'en-US', {
        style: 'currency',
        currency,
        maximumFractionDigits: currency === 'VND' ? 0 : 2,
    }).format(value);
}

export function formatDate(value, options, language = i18n.language) {
    return new Intl.DateTimeFormat(language === 'vi' ? 'vi-VN' : 'en-US', options).format(
        new Date(value),
    );
}
