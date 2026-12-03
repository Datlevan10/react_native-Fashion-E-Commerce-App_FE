import * as SecureStore from 'expo-secure-store';
import { AUTH_KEYS, clearSession, refreshAuthToken } from '../utils/AuthUtils';
import { isAccessTokenExpired, resolveSessionRole } from '../utils/authSession';

/** Restore the persisted role session and refresh an expired access token. */
export async function bootstrapSession() {
    const legacyCustomerToken = await SecureStore.getItemAsync('access_token');
    const storedRole = await SecureStore.getItemAsync('user_type');
    const role = resolveSessionRole(storedRole, Boolean(legacyCustomerToken));

    if (role && !storedRole) await SecureStore.setItemAsync('user_type', role);

    const keys = AUTH_KEYS[role];
    const token = keys && (await SecureStore.getItemAsync(keys.access));
    const expiry = keys && (await SecureStore.getItemAsync(keys.expiry));
    const isLoggedIn =
        Boolean(token) && (!isAccessTokenExpired(expiry) || (await refreshAuthToken(role)));

    if (!isLoggedIn && role) await clearSession(role);
    return { isLoggedIn, showWelcome: !isLoggedIn };
}
