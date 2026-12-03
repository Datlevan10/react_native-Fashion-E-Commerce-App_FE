export const linking = {
    prefixes: ['fashion-e-commerce-app://', 'computer-store://', 'happyfield://'],
    config: {
        screens: {
            MyOrdersScreen: 'orders',
            HomeScreen: {
                path: 'home',
                screens: {
                    Home: '',
                    Explore: 'explore',
                    Wishlist: 'wishlist',
                    Notification: 'notifications',
                    Profile: 'profile',
                },
            },
            ZaloPayStatusScreen: 'payment-status',
        },
    },
};
