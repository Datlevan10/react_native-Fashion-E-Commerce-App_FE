import api from '../../../api/AxiosInstance';

export const writeReviewProduct = async (reviewData) => {
    return api.post('/reviews', reviewData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
};

export const filterReviewsByStar = async (star, productId) => {
    return api.get(`/reviews/filter-by-star?stars_review=${star}&product_id=${productId}`);
};

export const filterReviewByHighest = async (productId) => {
    return api.get(`/reviews/filter-by-highest?product_id=${productId}`);
};

export const filterReviewByLowest = async (productId) => {
    return api.get(`/reviews/filter-by-lowest?product_id=${productId}`);
};

export const filterReviewByNewest = async (productId) => {
    return api.get(`/reviews/filter-by-newest?product_id=${productId}`);
};

export const filterReviewByOldest = async (productId) => {
    return api.get(`/reviews/filter-by-oldest?product_id=${productId}`);
};

export const filterReviewByMedia = async (productId) => {
    return api.get(`/reviews/filter-by-media?product_id=${productId}`);
};

export const filterReviewByMostHelpFul = async (productId) => {
    return api.get(`/reviews/filter-by-most-helpful?product_id=${productId}`);
};

export const getAllReviews = async () => {
    return api.get('/reviews');
};

export const getReviewByProductId = async (productId) => {
    return api.get(`/reviews/product/${productId}`);
};

export const getReviewByProductIdLimit = async (productId, limit) => {
    return api.get(`/reviews/product/${productId}/limit?limit=${parseInt(limit, 10)}`);
};

export const postHelpfulCount = async (reviewId) => {
    return api.post('/reviews/post-helpful-count', { review_id: reviewId });
};

export const reportReview = async (data) => {
    return api.post(`/report_reviews`, data);
};

export default {
    writeReviewProduct,
    filterReviewsByStar,
    filterReviewByHighest,
    filterReviewByLowest,
    filterReviewByNewest,
    filterReviewByOldest,
    filterReviewByMedia,
    filterReviewByMostHelpFul,
    getAllReviews,
    getReviewByProductId,
    getReviewByProductIdLimit,
    postHelpfulCount,
    reportReview,
};
