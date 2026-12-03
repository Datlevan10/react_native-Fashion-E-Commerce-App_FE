import api from '../../../api/AxiosInstance';

export const getAdminProfile = async () => {
    return api.get('/admin/profile');
};

export const getInfoCustomerByCustomerId = async (customerId) => {
    return api.get(`/customers/${customerId}`);
};

export const updateCustomer = async (customerId, data, hasImages = false) => {
    const headers = hasImages
        ? { 'Content-Type': 'multipart/form-data' }
        : { 'Content-Type': 'application/json' };

    return api.put(`/customers/${customerId}`, data, { headers });
};

export const updateCustomerPassword = async (customerId, oldPassword, newPassword) => {
    return api.post('/customers/auth/update-password', {
        customer_id: customerId,
        old_password: oldPassword,
        new_password: newPassword,
    });
};

export default {
    getAdminProfile,
    getInfoCustomerByCustomerId,
    updateCustomer,
    updateCustomerPassword,
};
