import React, { useEffect, useState } from 'react';
import { createNavigationContainerRef } from '@react-navigation/native';
import { clearSession, subscribeAuthState } from '../utils/AuthUtils';
import { setUnauthorizedHandler } from '../api/AxiosInstance';
import { bootstrapSession } from './bootstrap';
import RootNavigator from '../navigation/RootNavigator';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { restoreLanguage } from '../locales/language';

const navigationRef = createNavigationContainerRef();

export default function AppProviders() {
    const [session, setSession] = useState(null);

    useEffect(() => {
        let mounted = true;
        Promise.all([bootstrapSession(), restoreLanguage(AsyncStorage)])
            .then(([restoredSession]) => {
                if (mounted) setSession(restoredSession);
            })
            .catch(async () => {
                await clearSession().catch(() => undefined);
                if (mounted) setSession({ isLoggedIn: false, showWelcome: true });
            });

        const unsubscribeAuth = subscribeAuthState((isLoggedIn) => {
            setSession((current) => ({
                isLoggedIn,
                showWelcome: current?.showWelcome ?? false,
            }));
        });

        setUnauthorizedHandler(async () => {
            await clearSession();
            setSession({ isLoggedIn: false, showWelcome: false });
            if (navigationRef.isReady()) {
                navigationRef.reset({
                    index: 0,
                    routes: [{ name: 'UserTypeSelectionScreen' }],
                });
            }
        });

        return () => {
            mounted = false;
            unsubscribeAuth();
            setUnauthorizedHandler(null);
        };
    }, []);

    if (!session) return null;

    const initialRouteName = session.showWelcome
        ? 'WelcomeScreen'
        : session.isLoggedIn
          ? 'HomeScreen'
          : 'UserTypeSelectionScreen';

    return <RootNavigator navigationRef={navigationRef} initialRouteName={initialRouteName} />;
}
