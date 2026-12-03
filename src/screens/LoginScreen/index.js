import React, { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useFocusEffect } from '@react-navigation/native';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Alert,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import CustomTextInput from '../../components/TextField/CustomTextInput';
import PasswordTextInput from '../../components/TextField/PasswordTextInput';
import CustomHandleButton from '../../components/Button/CustomHandleButton';

import Checkbox from 'expo-checkbox';
import Colors from '../../styles/Color';
import { LinearGradient } from 'expo-linear-gradient';
import ShowAlertWithTitleContentAndOneActions from '../../components/Alert/ShowAlertWithTitleContentAndOneActions ';
import apiService from '../../api/ApiService';
import { storeLoginData } from '../../utils/AuthUtils';

export default function LoginScreen({ navigation }) {
    const { t } = useTranslation();
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [isRemember, setIsRemember] = useState(false);
    const [identifierError, setIdentifierError] = useState('');
    const [passwordError, setPasswordError] = useState('');

    useFocusEffect(
        useCallback(() => {
            setIdentifier('');
            setPassword('');
            setIsRemember(false);
            setIdentifierError('');
            setPasswordError('');
        }, []),
    );

    // function handle Login
    const handleLogin = async () => {
        const identifierErr = validateIdentifier(identifier);
        const passwordErr = !password
            ? t('auth.passwordRequired')
            : password.length < 8
              ? t('auth.passwordMin')
              : '';

        setIdentifierError(identifierErr);
        setPasswordError(passwordErr);

        if (!identifierErr && !passwordErr) {
            const loginData = {
                identifier,
                password,
            };

            try {
                const response = await apiService.authenticateLoginCustomer(loginData);

                if (response.status === 200) {
                    const { access_token, refresh_token, id, expires_in } = response.data.data;
                    await storeLoginData('customer', {
                        access_token,
                        refresh_token,
                        id,
                        expires_in,
                    });

                    ShowAlertWithTitleContentAndOneActions(
                        t('auth.loginSuccess'),
                        t('auth.welcome'),
                    );
                    navigation.replace('HomeScreen');
                } else if (response.status === 401) {
                    const errorMessage = response.data?.message || t('auth.invalidCredentials');
                    Alert.alert(t('auth.loginFailed'), errorMessage);
                } else {
                    const errorMessages = response.errors
                        ? Object.values(response.errors).flat().join('\n')
                        : t('common.error');
                    Alert.alert(t('auth.loginFailed'), errorMessages);
                }
            } catch (error) {
                if (error.response && error.response.status === 401) {
                    const errorMessage =
                        error.response.data?.message || t('auth.invalidCredentials');
                    Alert.alert(t('auth.loginFailed'), errorMessage);
                } else {
                    Alert.alert(
                        t('auth.loginFailed'),
                        error.message || t('auth.invalidCredentials'),
                    );
                }
            }
        }
    };

    const validateIdentifier = (identifier) => {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phonePattern = /^[0-9]{10}$/;
        const usernamePattern = /^[a-zA-Z0-9_]+$/;

        if (!identifier) {
            return t('auth.required');
        }

        if (emailPattern.test(identifier)) {
            return '';
        } else if (phonePattern.test(identifier)) {
            return '';
        } else if (usernamePattern.test(identifier)) {
            return '';
        } else {
            if (identifier.includes('@')) {
                return t('auth.invalidEmail');
            } else if (/^\d+$/.test(identifier)) {
                return t('auth.invalidPhone');
            } else {
                return t('auth.invalidUsername');
            }
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.body}
        >
            <LinearGradient
                colors={['#029a67', '#e0e0e0']}
                style={styles.gradientBackground}
                start={{ x: 0.25, y: 0 }}
                end={{ x: 0.25, y: 0.25 }}
            >
                <View style={styles.container}>
                    <View>
                        <Text style={styles.loginText}>{t('auth.login')}</Text>
                        <Text style={styles.subtitleText}>{t('auth.welcomeBack')}</Text>
                    </View>
                    <CustomTextInput
                        value={identifier}
                        onChangeText={(text) => {
                            setIdentifier(text);
                            setIdentifierError('');
                        }}
                        placeholder={t('auth.emailOrUsername')}
                        prefixIcon="person"
                        textContentType="username"
                        autoComplete="username"
                    />
                    {identifierError ? (
                        <Text style={styles.errorText}>{identifierError}</Text>
                    ) : null}
                    <PasswordTextInput
                        value={password}
                        onChangeText={(text) => {
                            setPassword(text);
                            setPasswordError('');
                        }}
                        placeholder={t('auth.password')}
                    />
                    {passwordError ? <Text style={styles.errorText}>{passwordError}</Text> : null}
                    <View style={styles.rememberForgotContainer}>
                        <View style={styles.rememberContainer}>
                            <Checkbox
                                value={isRemember}
                                onValueChange={setIsRemember}
                                color={isRemember ? '#0098fd' : undefined}
                                style={styles.checkbox}
                            />
                            <Text style={styles.rememberText}>{t('auth.rememberPassword')}</Text>
                        </View>
                    </View>
                    <CustomHandleButton
                        buttonText={t('auth.login')}
                        buttonColor="#179e7a"
                        onPress={handleLogin}
                    />
                    <TouchableOpacity onPress={() => navigation.navigate('RegisterScreen')}>
                        <Text style={styles.forgotText}>{t('auth.noAccount')}</Text>
                    </TouchableOpacity>
                </View>
            </LinearGradient>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    body: {
        flex: 1,
    },
    gradientBackground: {
        flex: 1,
    },
    container: {
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: 18,
    },
    loginText: {
        fontSize: 50,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 20,
    },
    subtitleText: {
        fontSize: 18,
        color: '#fff',
        opacity: 0.8,
        marginBottom: 60,
    },
    rememberForgotContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginVertical: 15,
    },
    rememberContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    checkbox: {
        width: 18,
        height: 18,
        borderWidth: 1,
        borderColor: Colors.borderColor,
        borderRadius: 3,
    },
    rememberText: {
        marginLeft: 8,
        fontSize: 16,
        color: '#555',
    },
    forgotButton: {
        alignItems: 'flex-end',
        marginVertical: 10,
    },
    forgotText: {
        color: '#0098fd',
        fontSize: 16,
        fontWeight: '600',
    },
    errorText: {
        color: 'red',
        fontSize: 18,
    },
});
