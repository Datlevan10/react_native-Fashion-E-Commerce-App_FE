import api from '../../../api/AxiosInstance';

const countCollection = async (path, name) => {
    const response = await api.get(path);
    const collection = response.data?.data ?? response.data;
    if (!Array.isArray(collection)) {
        throw new Error(`Unexpected ${name} collection response.`);
    }
    return { data: { data: { total: collection.length } } };
};

export const getAllStaffs = async () => {
    return api.get('/staffs');
};

export const toggleStaffStatus = async (staffId) => {
    return api.put(`/admin/staffs/${staffId}/toggle-status`);
};

export const banCustomer = async (customerId, reason) => {
    return api.put(`/admin/customers/${customerId}/ban`, { reason });
};

export const getSalesReports = async (filters) => {
    return api.get('/admin/reports/sales', { params: filters });
};

export const getTotalCustomers = async () => {
    return countCollection('/customers', 'customer');
};

export const getTotalStaff = async () => {
    return countCollection('/staffs', 'staff');
};

export const getTotalProducts = async () => {
    return countCollection('/products', 'product');
};

export const getTotalCategories = async () => {
    return countCollection('/categories', 'category');
};

export const getAllStaff = async () => {
    return api.get('/staffs');
};

export const getStaffById = async (staffId) => {
    return api.get(`/admin/staff/${staffId}`);
};

export const createStaff = async (staffData) => {
    return api.post('/admin/staff', staffData);
};

export const updateStaff = async (staffId, staffData) => {
    return api.put(`/admin/staff/${staffId}`, staffData);
};

export const deleteStaff = async (staffId) => {
    return api.delete(`/admin/staff/${staffId}`);
};

export const getAllCustomers = async () => {
    return api.get('/customers');
};

export const getCustomerById = async (customerId) => {
    return api.get(`/customers/${customerId}`);
};

export const updateCustomerStatus = async (customerId, status) => {
    return api.put(`/admin/customers/${customerId}/status`, { status });
};

export const getDashboardStats = async (startDate = null, endDate = null) => {
    let url = '/admin/reports/dashboard';
    const params = new URLSearchParams();

    if (startDate) {
        params.append('start_date', startDate);
    }
    if (endDate) {
        params.append('end_date', endDate);
    }

    const queryString = params.toString();
    if (queryString) {
        url += `?${queryString}`;
    }

    return api.get(url);
};

export const getSalesReport = async (startDate, endDate) => {
    return api.get(`/admin/reports/sales?start_date=${startDate}&end_date=${endDate}`);
};

export const getCustomerReport = async (startDate, endDate) => {
    return api.get(`/admin/reports/customers?start_date=${startDate}&end_date=${endDate}`);
};

export const getProductReport = async (startDate, endDate) => {
    return api.get(`/admin/reports/products?start_date=${startDate}&end_date=${endDate}`);
};

export default {
    getAllStaffs,
    toggleStaffStatus,
    banCustomer,
    getSalesReports,
    getTotalCustomers,
    getTotalStaff,
    getTotalProducts,
    getTotalCategories,
    getAllStaff,
    getStaffById,
    createStaff,
    updateStaff,
    deleteStaff,
    getAllCustomers,
    getCustomerById,
    updateCustomerStatus,
    getDashboardStats,
    getSalesReport,
    getCustomerReport,
    getProductReport,
};
