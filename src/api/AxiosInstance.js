import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import API_BASE_URL from '../configs/config';
import { AUTH_KEYS } from '../constants/auth';
import { resolveSessionRole } from '../utils/authSession';
import { normalizeApiError } from './errors';

const API_URL = `${API_BASE_URL.replace(/\/$/, '')}/api/v1`;
const api = axios.create({
    baseURL: API_URL,
    timeout: 20000,
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
});

let refreshPromise;
let unauthorizedHandler;
export const setUnauthorizedHandler = (handler) => {
    unauthorizedHandler = handler;
};

api.interceptors.request.use(async (config) => {
    if (config.skipAuth) return config;
    const role = resolveSessionRole(
        await SecureStore.getItemAsync('user_type'),
        Boolean(await SecureStore.getItemAsync(AUTH_KEYS.customer.access)),
    );
    const keys = AUTH_KEYS[role];
    const token = keys && (await SecureStore.getItemAsync(keys.access));
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        error.apiError = normalizeApiError(error);
        const original = error.config;
        if (error.response?.status !== 401 || !original || original._retry || original.skipAuth) {
            return Promise.reject(error);
        }
        original._retry = true;
        try {
            if (!refreshPromise) {
                refreshPromise = (async () => {
                    const role = resolveSessionRole(
                        await SecureStore.getItemAsync('user_type'),
                        Boolean(await SecureStore.getItemAsync(AUTH_KEYS.customer.access)),
                    );
                    const keys = AUTH_KEYS[role];
                    const refreshToken = keys && (await SecureStore.getItemAsync(keys.refresh));
                    if (!refreshToken) throw new Error('No refresh token available');
                    const response = await axios.post(
                        `${API_URL}${keys.refreshPath}`,
                        { refresh_token: refreshToken },
                        { timeout: 20000 },
                    );
                    const payload = response.data?.data || response.data;
                    if (!payload?.access_token)
                        throw new Error('Refresh response did not contain an access token');
                    await SecureStore.setItemAsync(keys.access, payload.access_token);
                    if (payload.refresh_token)
                        await SecureStore.setItemAsync(keys.refresh, payload.refresh_token);
                    if (payload.expires_in)
                        await SecureStore.setItemAsync(
                            keys.expiry,
                            String(Date.now() + payload.expires_in * 1000),
                        );
                    return payload.access_token;
                })().finally(() => {
                    refreshPromise = undefined;
                });
            }
            const token = await refreshPromise;
            original.headers = original.headers || {};
            original.headers.Authorization = `Bearer ${token}`;
            return api(original);
        } catch (refreshError) {
            refreshError.apiError = normalizeApiError(refreshError);
            const role = resolveSessionRole(
                await SecureStore.getItemAsync('user_type'),
                Boolean(await SecureStore.getItemAsync(AUTH_KEYS.customer.access)),
            );
            const keys = AUTH_KEYS[role];
            if (keys)
                for (const key of Object.values(keys).slice(0, 4))
                    await SecureStore.deleteItemAsync(key);
            await SecureStore.deleteItemAsync('user_type');
            unauthorizedHandler?.();
            return Promise.reject(refreshError);
        }
    },
);

export default api;
