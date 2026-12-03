import { Linking } from 'react-native';
import paymentService from './paymentService';

const unwrap = (response) => response?.data?.data ?? response?.data ?? {};
const normalizeStatus = (payload) =>
    String(payload?.payment_status ?? payload?.status ?? 'pending').toLowerCase();

class ZaloPayService {
    async openPayment(url) {
        if (!url || !/^https:\/\//i.test(url))
            throw new Error('The payment provider did not return a secure payment URL.');
        await Linking.openURL(url);
        return { success: true };
    }

    async queryPaymentStatus(appTransId) {
        if (!appTransId)
            return { success: false, status: 'error', error: 'Missing payment transaction ID.' };
        try {
            const response = await paymentService.queryZaloPayStatus(appTransId);
            const data = unwrap(response);
            const status = normalizeStatus(data);
            return {
                success: ['success', 'completed', 'paid'].includes(status),
                status,
                message: data.message || this.getStatusMessage(status),
                data,
            };
        } catch (error) {
            return {
                success: false,
                status: 'error',
                error:
                    error.response?.data?.message || error.message || 'Could not verify payment.',
            };
        }
    }

    getStatusMessage(status) {
        const messages = {
            pending: 'Payment is awaiting confirmation from ZaloPay.',
            success: 'Payment completed successfully.',
            completed: 'Payment completed successfully.',
            paid: 'Payment completed successfully.',
            failed: 'Payment failed.',
            cancelled: 'Payment was cancelled.',
            error: 'Payment status could not be checked.',
        };
        return messages[status] || 'Payment status is unavailable.';
    }
}

export default new ZaloPayService();
