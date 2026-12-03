import api from '../../../api/AxiosInstance';

export const addProductToCart = async (productData) => {
    return api.post('/carts', productData);
};

export const getProductInCartDetailByCustomerId = async (customerId, config = {}) => {
    return api.get(`/cart_details/customer/${customerId}/not-ordered-cart_details`, config);
};

export const deleteItemInCart = async (cartDetailId) => {
    return api.delete(`/cart_details/${cartDetailId}/delete-item-in-cart`);
};

export const getTotalCarts = async () => {
    const response = await api.get('/carts');
    const carts = response.data?.data ?? response.data;
    if (!Array.isArray(carts)) throw new Error('Unexpected cart collection response.');
    return { data: { data: { total: carts.length } } };
};

export const getActiveCarts = async () => {
    const response = await api.get('/carts');
    const carts = response.data?.data ?? response.data;
    if (!Array.isArray(carts)) throw new Error('Unexpected cart collection response.');
    const activeCarts = carts.filter((cart) => !cart.is_ordered);
    return {
        data: { data: { active: activeCarts.length, carts: activeCarts } },
    };
};

export const getCartStatistics = async () => {
    // Get all carts and calculate statistics
    const response = await api.get('/carts');
    const carts = response.data?.data ?? response.data;
    if (!Array.isArray(carts)) throw new Error('Unexpected cart collection response.');

    const statistics = {
        total: carts.length,
        active: carts.filter((c) => !c.is_ordered).length,
        completed: carts.filter((c) => c.is_ordered).length,
    };

    return { data: statistics };
};

export const getAllCarts = async (page = 1, limit = 20) => {
    // Get all carts with pagination params (backend may or may not use them)
    return api.get(`/carts?page=${page}&limit=${limit}`);
};

export const getCustomerCart = async (customerId, config = {}) => {
    return api.get(`/carts/not-ordered-carts/customer/${customerId}`, config);
};

export const createCart = async (customerId) => {
    return api.post('/carts', { customer_id: customerId });
};

export const addToCart = async (cartData) => {
    return api.post('/carts', cartData);
};

export const getCartItems = async (cartId, config = {}) => {
    return api.get(`/cart_details/cart/${cartId}`, config);
};

export const updateCartItem = async (cartDetailId, quantity) => {
    return api.put(`/cart_details/${cartDetailId}`, { quantity });
};

export const removeFromCart = async (cartDetailId) => {
    return api.delete(`/cart_details/${cartDetailId}/delete-item-in-cart`);
};

export default {
    addProductToCart,
    getProductInCartDetailByCustomerId,
    deleteItemInCart,
    getTotalCarts,
    getActiveCarts,
    getCartStatistics,
    getAllCarts,
    getCustomerCart,
    createCart,
    addToCart,
    getCartItems,
    updateCartItem,
    removeFromCart,
};
