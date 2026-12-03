export const AUTH_KEYS = {
    customer: {
        access: 'access_token',
        refresh: 'refresh_token',
        id: 'customer_id',
        expiry: 'access_token_expiry',
        refreshPath: '/customers/auth/refresh-token',
        logoutPath: '/customers/auth/logout',
    },
    staff: {
        access: 'staff_access_token',
        refresh: 'staff_refresh_token',
        id: 'staff_id',
        expiry: 'staff_token_expiry',
        refreshPath: '/staffs/auth/refresh-token',
        logoutPath: '/staffs/auth/logout',
    },
    admin: {
        access: 'admin_access_token',
        refresh: 'admin_refresh_token',
        id: 'admin_id',
        expiry: 'admin_token_expiry',
        refreshPath: '/admins/auth/refresh-token',
        logoutPath: '/admins/auth/logout',
    },
};
