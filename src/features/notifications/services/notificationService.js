import api from '../../../api/AxiosInstance';

export const getNotification = async (customerId) => {
    return api.get('/notifications', { params: { customer_id: customerId } });
};

export const hideNotification = async (notificationId, data) => {
    return api.post(`/notifications/hide/${notificationId}`, data);
};

export default {
    getNotification,
    hideNotification,
};
