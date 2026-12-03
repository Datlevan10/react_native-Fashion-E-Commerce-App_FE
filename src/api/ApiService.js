import authService from '../features/auth/services/authService';
import productService from '../features/catalog/services/productService';
import cartService from '../features/cart/services/cartService';
import orderService from '../features/orders/services/orderService';
import paymentService from '../features/payments/services/paymentService';
import profileService from '../features/profile/services/profileService';
import notificationService from '../features/notifications/services/notificationService';
import adminService from '../features/admin/services/adminService';
import reviewService from '../features/reviews/services/reviewService';

const apiService = Object.freeze({
    ...authService,
    ...productService,
    ...cartService,
    ...orderService,
    ...paymentService,
    ...profileService,
    ...notificationService,
    ...adminService,
    ...reviewService,
});

export default apiService;
