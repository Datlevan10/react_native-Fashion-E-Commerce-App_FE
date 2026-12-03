import api from '../../../api/AxiosInstance';

export const registerCustomer = async (customerData) => {
    return api.post('/customers', customerData);
};

export const authenticateLoginCustomer = async (loginData) => {
    return api.post('/customers/auth/login', loginData, { skipAuth: true });
};

export const logout = async () => {
    return api.post('customers/auth/logout');
};

export const staffLogin = async (credentials) => {
    return api.post('/staffs/auth/login', credentials, { skipAuth: true });
};

export const staffLogout = async () => {
    return api.post('/staffs/auth/logout');
};

export const staffRefreshToken = async (refreshToken) => {
    return api.post(
        '/staffs/auth/refresh-token',
        {
            refresh_token: refreshToken,
        },
        { skipAuth: true },
    );
};

export const adminLogin = async (credentials) => {
    return api.post('/admins/auth/login', credentials, { skipAuth: true });
};

export const adminLogout = async () => {
    return api.post('/admins/auth/logout');
};

export const adminRefreshToken = async (refreshToken) => {
    return api.post(
        '/admins/auth/refresh-token',
        {
            refresh_token: refreshToken,
        },
        { skipAuth: true },
    );
};

export default {
    registerCustomer,
    authenticateLoginCustomer,
    logout,
    staffLogin,
    staffLogout,
    staffRefreshToken,
    adminLogin,
    adminLogout,
    adminRefreshToken,
};
