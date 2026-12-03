import api from '../../../api/AxiosInstance';

export const getStores = async () => {
    return api.get('/stores');
};

export const getEventImageActive = async () => {
    return api.get('/events/is-active/active');
};

export const getCategories = async () => {
    return api.get('/categories');
};

export const createCategory = async (categoryData) => {
    return api.post('/categories', categoryData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
};

export const updateCategory = async (categoryId, categoryData) => {
    // Check if we're dealing with FormData or regular JSON
    const isFormData = categoryData instanceof FormData;

    if (isFormData) {
        // Add _method field for PUT request simulation
        categoryData.append('_method', 'PUT');

        // Use POST with _method override for FormData
        return api.post(`/categories/${categoryId}`, categoryData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
    } else {
        // Regular JSON update without image
        return api.put(`/categories/${categoryId}`, categoryData, {
            headers: { 'Content-Type': 'application/json' },
        });
    }
};

export const deleteCategory = async (categoryId) => {
    return api.delete(`/categories/${categoryId}`);
};

export const getCategoryById = async (categoryId) => {
    return api.get(`/categories/${categoryId}`);
};

export const getListAllProducts = async () => {
    return api.get('/products');
};

export const getProductByProductId = async (productId) => {
    return api.get(`/products/${productId}`);
};

export const searchProducts = async (keyword) => {
    return api.get('/products/search', { params: { keyword } });
};

export const getFeatureProducts = async (categoryId) => {
    return api.get(`/products/category/${categoryId}`);
};

export const getProductsByCategoryId = async (categoryId) => {
    return api.get(`/products/category/${categoryId}`);
};

export const getLimitedProductsByCategoryId = async (categoryId, limit) => {
    return api.get(`/products/category/${categoryId}/limit/${limit}`);
};

export const getLimitedProducts = async (limit) => {
    return api.get(`/products/limit/${limit}`);
};

export const filterProductsByStars = async (stars) => {
    return api.get(`/products/filter-by-stars?stars=${stars}`);
};

export const filterProductsBySizes = async (size) => {
    return api.get(`/products/filter-by-sizes?size=${size}`);
};

export const filterProductsByPrice = async (minPrice, maxPrice, sort = 'asc') => {
    const params = new URLSearchParams();
    if (minPrice !== null && minPrice !== undefined) params.append('min_price', minPrice);
    if (maxPrice !== null && maxPrice !== undefined) params.append('max_price', maxPrice);
    if (sort) params.append('sort', sort);
    return api.get(`/products/filter-by-price?${params.toString()}`);
};

export const filterProductsByTotalReviews = async (filter) => {
    return api.get(`/products/filter/total-reviews?filter=${filter}`);
};

export const filterProductsByAverageReviews = async (filter) => {
    return api.get(`/products/filter/average-reviews?filter=${filter}`);
};

export const addProductToFavorite = async (productData) => {
    return api.post('/product_favorites', productData);
};

export const getFavoriteProductByCustomerId = async (customerId) => {
    return api.get(`/product_favorites/customer/${customerId}`);
};

export const removeProductFromFavorite = async (productFavoriteId) => {
    return api.delete(`/product_favorites/${productFavoriteId}`);
};

export const getAllProductsAdmin = async () => {
    return api.get(`/products`);
};

export const createProduct = async (productData) => {
    return api.post('/products', productData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
};

export const updateProduct = async (productId, productData, hasImages = false) => {
    const isFormData = productData instanceof FormData || hasImages;

    if (isFormData) {
        // Nếu chưa phải FormData mà hasImages = true thì báo lỗi
        if (!(productData instanceof FormData)) {
            console.error('Error: hasImages is true but productData is not FormData');
            return api.put(`/products/${productId}`, productData, {
                headers: { 'Content-Type': 'application/json' },
            });
        }

        // Chỉ append khi chắc chắn là FormData
        productData.append('_method', 'PUT');

        return api.post(`/products/${productId}`, productData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
    } else {
        // Nếu là JSON thì thêm _method bằng cách merge object
        const payload = { ...productData, _method: 'PUT' };

        return api.put(`/products/${productId}`, payload, {
            headers: { 'Content-Type': 'application/json' },
        });
    }
};

export const deleteProduct = async (productId) => {
    return api.delete(`/products/${productId}`);
};

export default {
    getStores,
    getEventImageActive,
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    getCategoryById,
    getListAllProducts,
    getProductByProductId,
    searchProducts,
    getFeatureProducts,
    getProductsByCategoryId,
    getLimitedProductsByCategoryId,
    getLimitedProducts,
    filterProductsByStars,
    filterProductsBySizes,
    filterProductsByPrice,
    filterProductsByTotalReviews,
    filterProductsByAverageReviews,
    addProductToFavorite,
    getFavoriteProductByCustomerId,
    removeProductFromFavorite,
    getAllProductsAdmin,
    createProduct,
    updateProduct,
    deleteProduct,
};
