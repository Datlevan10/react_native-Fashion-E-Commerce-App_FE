import api from '../../../api/AxiosInstance';

export const getOrdersReports = async (filters) => {
    return api.get('/admin/reports/orders', { params: filters });
};

export const getOrderStatistics = async () => {
    try {
        const response = await api.get('/orders');
        // Handle different response structures
        let orders = response.data;
        if (response.data.data) {
            orders = response.data.data;
        }

        if (!Array.isArray(orders)) {
            throw new Error('Unexpected order collection response.');
        }

        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

        const todayOrders = orders.filter((o) => {
            const orderDate = new Date(o.created_at || o.date_created || 0);
            return orderDate >= today;
        }).length;

        const weekOrders = orders.filter((o) => {
            const orderDate = new Date(o.created_at || o.date_created || 0);
            return orderDate >= weekAgo;
        }).length;

        const monthOrders = orders.filter((o) => {
            const orderDate = new Date(o.created_at || o.date_created || 0);
            return orderDate >= monthAgo;
        }).length;

        // Calculate revenue
        const todayRevenue = orders
            .filter((o) => {
                const orderDate = new Date(o.created_at || o.date_created || 0);
                return orderDate >= today;
            })
            .reduce((sum, order) => sum + parseFloat(order.total_price || order.total || 0), 0);

        const weekRevenue = orders
            .filter((o) => {
                const orderDate = new Date(o.created_at || o.date_created || 0);
                return orderDate >= weekAgo;
            })
            .reduce((sum, order) => sum + parseFloat(order.total_price || order.total || 0), 0);

        const monthRevenue = orders
            .filter((o) => {
                const orderDate = new Date(o.created_at || o.date_created || 0);
                return orderDate >= monthAgo;
            })
            .reduce((sum, order) => sum + parseFloat(order.total_price || order.total || 0), 0);

        return {
            data: {
                today: todayOrders,
                week: weekOrders,
                month: monthOrders,
                todayRevenue: todayRevenue,
                weekRevenue: weekRevenue,
                monthRevenue: monthRevenue,
                total: orders.length,
                pending: orders.filter((o) => o.status === 'pending').length,
                confirmed: orders.filter((o) => o.status === 'confirmed').length,
                shipped: orders.filter((o) => o.status === 'shipped').length,
                delivered: orders.filter((o) => o.status === 'delivered').length,
                cancelled: orders.filter((o) => o.status === 'cancelled').length,
            },
        };
    } catch (error) {
        throw error;
    }
};

export const getRecentOrders = async (limit = 10) => {
    try {
        const response = await api.get('/orders');
        // Handle different response structures
        let orders = response.data;
        if (response.data.data) {
            orders = response.data.data;
        }

        if (!Array.isArray(orders)) {
            throw new Error('Unexpected order collection response.');
        }

        // Sort by created_at or id (descending) and take first 'limit' items
        const sortedOrders = orders
            .sort((a, b) => {
                const dateA = new Date(a.created_at || a.date_created || 0);
                const dateB = new Date(b.created_at || b.date_created || 0);
                return dateB - dateA;
            })
            .slice(0, limit);

        return { data: { orders: sortedOrders } };
    } catch (error) {
        throw error;
    }
};

export const getTotalOrders = async () => {
    const response = await api.get('/orders');
    const orders = response.data?.data ?? response.data;
    if (!Array.isArray(orders)) throw new Error('Unexpected order collection response.');
    return { data: { total: orders.length } };
};

export const getOrdersByStatus = async (status) => {
    // Use the correct backend route for filtering by status
    return api.get(`/orders/status/${status}`);
};

export const getAllOrders = async (page = 1, limit = 20, filters = {}) => {
    // Build query params
    const params = new URLSearchParams();
    params.append('page', page);
    params.append('limit', limit);

    // Add filters if provided
    if (filters.status && filters.status !== 'all') {
        // Use status-specific endpoint if filtering by status
        return api.get(`/orders/status/${filters.status}?${params.toString()}`);
    }

    // Add other filters as query params
    Object.keys(filters).forEach((key) => {
        if (filters[key] && filters[key] !== 'all') {
            params.append(key, filters[key]);
        }
    });

    return api.get(`/orders?${params.toString()}`);
};

export const createOrder = async (orderData) => {
    return api.post('/orders', orderData);
};

export const getCustomerOrders = async (customerId) => {
    return api.get(`/orders/customer/${customerId}`);
};

export const updateOrderStatus = async (orderId, status) => {
    return api.put(`/orders/${orderId}/status`, { order_status: status });
};

export const getOrderDetails = async (orderId) => {
    return api.get(`/orders/${orderId}`);
};

export const getOrderHistory = async () => {
    return api.get('/orders/history');
};

export const getOrderById = async (orderId) => {
    return api.get(`/orders/${orderId}`);
};

export const getOrderRevenue = async (startDate = null, endDate = null) => {
    let url = '/orders/revenue';
    const params = new URLSearchParams();

    if (startDate) {
        params.append('start_date', startDate);
    }
    if (endDate) {
        params.append('end_date', endDate);
    }

    if (params.toString()) {
        url += `?${params.toString()}`;
    }

    return api.get(url);
};

export const getAllOrderDetails = async () => {
    return api.get('/order_details');
};

export const getOrderDetailsByOrderId = async (orderId) => {
    const response = await api.get(`/order_details/order/${orderId}`);
    const details = response.data?.data ?? response.data;
    if (!Array.isArray(details)) throw new Error('Unexpected order detail response.');
    return { data: { order_details: details, product_count: details.length } };
};

export const getOrderDetailById = async (orderDetailId) => {
    return api.get(`/order_details/${orderDetailId}`);
};

export const getProductCountsForOrders = async (orders) => {
    try {
        // Lấy danh sách orderId duy nhất
        const orderIds = [
            ...new Set(orders.map((order) => order.order_id || order.id).filter(Boolean)),
        ];

        const productCountPromises = orderIds.map(async (orderId) => {
            const response = await api.get(`/order_details/order/${orderId}`, {
                // Cho phép 404 không bị coi là lỗi
                validateStatus: (status) => (status >= 200 && status < 300) || status === 404,
            });

            // Nếu có data dạng mảng thì dùng, nếu không thì coi như []
            const orderDetails = Array.isArray(response.data?.data) ? response.data.data : [];

            return { orderId, count: orderDetails.length };
        });

        // Chờ tất cả promise hoàn thành
        const productCounts = await Promise.all(productCountPromises);

        // Tạo map orderId -> count
        const countMap = {};
        productCounts.forEach(({ orderId, count }) => {
            countMap[orderId] = count;
        });

        // Gắn product_count vào từng order
        return orders.map((order) => ({
            ...order,
            product_count: countMap[order.order_id || order.id] || 0,
        }));
    } catch (error) {
        throw error;
    }
};

export const cancelOrderCustomer = async (orderId) => {
    return api.put(`/orders/${orderId}/cancel`);
};

export const cancelOrderAdmin = async (orderId) => {
    return api.put(`/orders/${orderId}/cancel`);
};

export default {
    getOrdersReports,
    getOrderStatistics,
    getRecentOrders,
    getTotalOrders,
    getOrdersByStatus,
    getAllOrders,
    createOrder,
    getCustomerOrders,
    updateOrderStatus,
    getOrderDetails,
    getOrderHistory,
    getOrderById,
    getOrderRevenue,
    getAllOrderDetails,
    getOrderDetailsByOrderId,
    getOrderDetailById,
    getProductCountsForOrders,
    cancelOrderCustomer,
    cancelOrderAdmin,
};
