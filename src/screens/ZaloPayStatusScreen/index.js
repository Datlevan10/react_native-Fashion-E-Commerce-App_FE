import React, { useEffect, useRef, useState } from 'react';
import { AppState, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, MaterialIcons } from '@expo/vector-icons';
import Colors from '../../styles/Color';
import ZaloPayService from '../../features/payments/services/ZaloPayService';

export default function ZaloPayStatusScreen({ navigation, route }) {
    const { orderId, appTransId, amount, description } = route.params || {};
    const appState = useRef(AppState.currentState);
    const [paymentStatus, setPaymentStatus] = useState('pending');
    const [statusMessage, setStatusMessage] = useState('Checking payment status with ZaloPay…');
    const [loading, setLoading] = useState(true);
    const checkStatus = async () => {
        setLoading(true);
        const result = await ZaloPayService.queryPaymentStatus(appTransId);
        setPaymentStatus(result.status);
        setStatusMessage(result.message || ZaloPayService.getStatusMessage(result.status));
        setLoading(false);
    };

    useEffect(() => {
        checkStatus();
        const appSubscription = AppState.addEventListener('change', (nextState) => {
            if (/inactive|background/.test(appState.current) && nextState === 'active')
                checkStatus();
            appState.current = nextState;
        });
        const unsubscribe = navigation.addListener('focus', checkStatus);
        return () => {
            appSubscription.remove();
            unsubscribe();
        };
    }, [appTransId, navigation]);

    const successful = ['success', 'completed', 'paid'].includes(paymentStatus);
    return (
        <LinearGradient colors={['#1a73e8', '#e3f2fd']} style={styles.container}>
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.header}>
                    <TouchableOpacity
                        accessibilityRole="button"
                        accessibilityLabel="Go back"
                        onPress={() => navigation.goBack()}
                        style={styles.backButton}
                    >
                        <Feather name="arrow-left" size={24} color={Colors.whiteColor} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Payment status</Text>
                </View>
                <View style={styles.statusCard}>
                    {successful ? (
                        <MaterialIcons name="check-circle" size={72} color={Colors.success} />
                    ) : loading ? null : (
                        <MaterialIcons name="info-outline" size={72} color={Colors.primary} />
                    )}
                    <Text style={styles.statusText}>{statusMessage}</Text>
                    <Text style={styles.detail}>Order #{orderId || '—'}</Text>
                    {Number.isFinite(Number(amount)) && (
                        <Text style={styles.detail}>
                            {Number(amount).toLocaleString('vi-VN')} VND
                        </Text>
                    )}
                    {!!description && <Text style={styles.detail}>{description}</Text>}
                    {loading && (
                        <Text style={styles.detail}>
                            Please wait while the server verifies the transaction.
                        </Text>
                    )}
                    {!loading && paymentStatus === 'pending' && (
                        <TouchableOpacity
                            accessibilityRole="button"
                            style={styles.button}
                            onPress={checkStatus}
                        >
                            <Text style={styles.buttonText}>Check status</Text>
                        </TouchableOpacity>
                    )}
                    <TouchableOpacity
                        accessibilityRole="button"
                        style={[styles.button, styles.secondary]}
                        onPress={() => navigation.navigate('MyOrdersScreen')}
                    >
                        <Text style={styles.buttonText}>View my orders</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        accessibilityRole="button"
                        style={[styles.button, styles.secondary]}
                        onPress={() => navigation.navigate('HomeScreen')}
                    >
                        <Text style={styles.buttonText}>Continue shopping</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    safeArea: { flex: 1 },
    header: { minHeight: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16 },
    backButton: { padding: 10 },
    headerTitle: { color: Colors.whiteColor, fontSize: 18, fontWeight: '600', marginLeft: 12 },
    statusCard: {
        margin: 20,
        marginTop: 48,
        padding: 24,
        borderRadius: 16,
        backgroundColor: Colors.whiteColor,
        alignItems: 'center',
        gap: 14,
    },
    statusText: { color: Colors.blackColor, fontSize: 18, fontWeight: '600', textAlign: 'center' },
    detail: { color: Colors.darkGray, textAlign: 'center' },
    button: {
        minHeight: 48,
        minWidth: '100%',
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.primary,
        paddingHorizontal: 18,
    },
    secondary: { backgroundColor: Colors.blackColor },
    buttonText: { color: Colors.whiteColor, fontSize: 16, fontWeight: '600' },
});
