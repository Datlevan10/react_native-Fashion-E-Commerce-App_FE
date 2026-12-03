import api from '../../../api/AxiosInstance';

export const createZaloPayPayment = async (paymentData) => {
    // Backend expects: order_id, amount, description
    return api.post('/payments/zalopay/create', paymentData);
};

export const queryZaloPayStatus = async (appTransId) => {
    // Backend expects app_trans_id in request body
    return api.post('/payments/zalopay/query', { app_trans_id: appTransId });
};

export default {
    createZaloPayPayment,
    queryZaloPayStatus,
};
