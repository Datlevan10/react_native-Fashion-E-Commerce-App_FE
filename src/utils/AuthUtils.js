import * as SecureStore from 'expo-secure-store';
import api from '../api/AxiosInstance';
import { AUTH_KEYS } from '../constants/auth';
export { AUTH_KEYS } from '../constants/auth';

const sessionListeners = new Set();
export const subscribeAuthState = (listener) => {
    sessionListeners.add(listener);
    return () => sessionListeners.delete(listener);
};
const notifyAuthState = (isAuthenticated) =>
    sessionListeners.forEach((listener) => listener(isAuthenticated));

export async function getCurrentUserType() {
    return SecureStore.getItemAsync('user_type');
}

export async function storeLoginData(userType, payload) {
    const keys = AUTH_KEYS[userType];
    if (!keys || !payload?.access_token) throw new Error('Invalid authentication response');
    const previousRole = await getCurrentUserType();
    if (previousRole && previousRole !== userType) await clearSession(previousRole);
    if (!previousRole && userType !== 'customer') await clearSession('customer');
    await SecureStore.setItemAsync(keys.access, payload.access_token);
    if (payload.refresh_token) await SecureStore.setItemAsync(keys.refresh, payload.refresh_token);
    const id = payload.id ?? payload.customer_id ?? payload.staff_id ?? payload.admin_id;
    if (id !== undefined && id !== null) await SecureStore.setItemAsync(keys.id, String(id));
    if (payload.expires_in)
        await SecureStore.setItemAsync(
            keys.expiry,
            String(Date.now() + Number(payload.expires_in) * 1000),
        );
    await SecureStore.setItemAsync('user_type', userType);
    notifyAuthState(true);
}

export async function clearSession(userType = null) {
    const role = userType || (await getCurrentUserType());
    const keys = AUTH_KEYS[role];
    if (keys)
        await Promise.all(
            [keys.access, keys.refresh, keys.id, keys.expiry].map((key) =>
                SecureStore.deleteItemAsync(key),
            ),
        );
    await SecureStore.deleteItemAsync('user_type');
    notifyAuthState(false);
}

export async function refreshAuthToken(userType) {
    const keys = AUTH_KEYS[userType];
    const refreshToken = keys && (await SecureStore.getItemAsync(keys.refresh));
    if (!refreshToken) return false;
    const response = await api.post(
        keys.refreshPath,
        { refresh_token: refreshToken },
        { skipAuth: true },
    );
    const payload = response.data?.data || response.data;
    if (!payload?.access_token) return false;
    await storeLoginData(userType, {
        ...payload,
        [userType === 'staff' ? 'staff_id' : userType === 'admin' ? 'admin_id' : 'customer_id']:
            await SecureStore.getItemAsync(keys.id),
    });
    return true;
}

export async function handleLogout(setIsLoggedIn, userType = null) {
    const role = userType || (await getCurrentUserType()) || 'customer';
    try {
        const keys = AUTH_KEYS[role];
        if (keys && (await SecureStore.getItemAsync(keys.access)))
            await api.post(keys.logoutPath).catch(() => undefined);
    } finally {
        await clearSession(role);
        setIsLoggedIn?.(false);
    }
}

export const handleUniversalLogout = async (userType, navigation) => {
    await handleLogout(null, userType);
    navigation?.reset({ index: 0, routes: [{ name: 'UserTypeSelectionScreen' }] });
};
