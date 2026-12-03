import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { linking } from './linking';

import WelcomeScreen from '../screens/WelcomeScreen';
import UserTypeSelectionScreen from '../screens/UserTypeSelectionScreen';
import LoginScreen from '../screens/LoginScreen';
import StaffLoginScreen from '../screens/StaffLoginScreen';
import AdminLoginScreen from '../screens/AdminLoginScreen';
import AdminDrawerNavigator from './AdminDrawerNavigator';
import StaffManagementScreen from '../screens/StaffManagementScreen';
import AddStaffScreen from '../screens/StaffManagementScreen/AddStaffScreen';
import HomeScreen from '../screens/HomeScreen';
import ExploreScreen from '../screens/ExploreScreen';
import CategoryProductsScreen from '../screens/CategoryProductsScreen';
import ProductDetailScreen from '../screens/ProductDetailScreen';
import CartScreen from '../screens/CartScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ManagerProfileScreen from '../screens/ProfileScreen/ManagerProfileScreen';
import DetailProfileScreen from '../screens/ProfileScreen/DetailProfileScreen';
import SettingsScreen from '../screens/ProfileScreen/SettingsScreen';
import MyOrderScreen from '../screens/ProfileScreen/MyOrderScreen';
import RegisterScreen from '../screens/RegisterScreen';
import ChangePasswordScreen from '../screens/ChangePasswordScreen/ChangePasswordScreen';
import OrderScreen from '../screens/OrderScreen';
import TrackingDetailScreen from '../screens/CheckoutScreen/TrackingDetailScreen';
import WishlistScreen from '../screens/WishlistScreen';
import MyOrdersScreen from '../screens/MyOrdersScreen';
import OrderDetailsScreen from '../screens/OrderDetailsScreen';
import ZaloPayStatusScreen from '../screens/ZaloPayStatusScreen';

const Stack = createStackNavigator();

const screens = [
    ['WelcomeScreen', WelcomeScreen],
    ['UserTypeSelectionScreen', UserTypeSelectionScreen],
    ['LoginScreen', LoginScreen],
    ['StaffLoginScreen', StaffLoginScreen],
    ['AdminLoginScreen', AdminLoginScreen],
    ['AdminDrawer', AdminDrawerNavigator],
    ['RegisterScreen', RegisterScreen],
    ['HomeScreen', HomeScreen],
    ['ExploreScreen', ExploreScreen],
    ['CategoryProductsScreen', CategoryProductsScreen],
    ['ProductDetailScreen', ProductDetailScreen],
    ['CartScreen', CartScreen],
    ['OrderScreen', OrderScreen],
    ['TrackingDetailScreen', TrackingDetailScreen],
    ['WishlistScreen', WishlistScreen],
    ['ProfileScreen', ProfileScreen],
    ['ManagerProfileScreen', ManagerProfileScreen],
    ['DetailProfileScreen', DetailProfileScreen],
    ['SettingsScreen', SettingsScreen],
    ['ChangePasswordScreen', ChangePasswordScreen],
    ['MyOrdersScreen', MyOrdersScreen],
    ['MyOrderScreen', MyOrderScreen],
    ['OrderDetailsScreen', OrderDetailsScreen],
    ['ZaloPayStatusScreen', ZaloPayStatusScreen],
    ['StaffManagementScreen', StaffManagementScreen],
    ['AddStaffScreen', AddStaffScreen],
];

export default function RootNavigator({ navigationRef, initialRouteName }) {
    return (
        <NavigationContainer ref={navigationRef} linking={linking}>
            <Stack.Navigator
                initialRouteName={initialRouteName}
                screenOptions={{ headerShown: false }}
            >
                {screens.map(([name, component]) => (
                    <Stack.Screen key={name} name={name} component={component} />
                ))}
            </Stack.Navigator>
        </NavigationContainer>
    );
}
