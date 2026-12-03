const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;

if (!API_BASE_URL) {
    throw new Error('EXPO_PUBLIC_API_URL must be set to the Laravel API origin.');
}

if (!__DEV__ && !API_BASE_URL.startsWith('https://')) {
    throw new Error('EXPO_PUBLIC_API_URL must use HTTPS outside development.');
}

export default API_BASE_URL;
