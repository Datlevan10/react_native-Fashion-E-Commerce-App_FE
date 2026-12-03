import React, { useState, useEffect, useRef } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Alert,
    ActivityIndicator,
    Image,
    SafeAreaView,
} from "react-native";
import {
    Feather,
    MaterialIcons,
    FontAwesome5,
    AntDesign,
} from "react-native-vector-icons";
import * as SecureStore from "expo-secure-store";
import Colors from "../../styles/Color";
import apiService from "../../api/ApiService";
import API_BASE_URL from "../../configs/config";
import ZaloPayService from "../../features/payments/services/ZaloPayService";
import { buildOrderPayload, calculateCartTotal, normalizeCartItem, validateCheckout } from "../../utils/commerce";

const OrderScreen = ({ navigation, route }) => {
    const { cartId, cartItems = [] } = route.params || {};

    const [orderData, setOrderData] = useState({
        shipping_address: "",
        shipping_city: "",
        shipping_phone: "",
        payment_method: "cash_on_delivery",
        notes: "",
    });

    const [loading, setLoading] = useState(false);
    const [orderStarted, setOrderStarted] = useState(false);
    const [customerId, setCustomerId] = useState(null);
    const [orderItems, setOrderItems] = useState(cartItems.map(normalizeCartItem));
    const [totalAmount, setTotalAmount] = useState(0);
    const submitting = useRef(false);

    useEffect(() => {
        loadCustomerData();
        calculateTotal();
    }, [orderItems]);

    const loadCustomerData = async () => {
        try {
            const customerIdStored = await SecureStore.getItemAsync(
                "customer_id"
            );
            setCustomerId(customerIdStored);
        } catch (error) {
            Alert.alert("Error", "Please login to continue");
            navigation.navigate("LoginScreen");
        }
    };

    const calculateTotal = () => {
        setTotalAmount(calculateCartTotal(orderItems));
    };

    const handleInputChange = (field, value) => {
        setOrderData((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const validateOrderData = () => {
        const message = validateCheckout({ cartId, customerId, items: orderItems, address: orderData.shipping_address, city: orderData.shipping_city, phone: orderData.shipping_phone, paymentMethod: orderData.payment_method });
        if (message) Alert.alert("Checkout details needed", message);
        return !message;
    };

    const createOrder = async () => {
        if (submitting.current || orderStarted || !validateOrderData()) return;
        submitting.current = true;
        setOrderStarted(true);

        try {
            setLoading(true);

            // Validate cart exists and has items
            if (!cartId) {
                throw new Error('Giỏ hàng không tồn tại');
            }

            if (!orderItems || orderItems.length === 0) {
                throw new Error('Giỏ hàng trống. Vui lòng thêm sản phẩm vào giỏ hàng');
            }

            if (!customerId) {
                throw new Error('Vui lòng đăng nhập để tiếp tục');
            }

            // Use the simplified backend API format based on your test
            const orderPayload = buildOrderPayload({
                cartId, customerId, items: orderItems,
                address: orderData.shipping_address, city: orderData.shipping_city,
                phone: orderData.shipping_phone, paymentMethod: orderData.payment_method,
                notes: orderData.notes,
            });

            // Handle different payment methods
            if (orderData.payment_method === "zalopay") {
                await handleZaloPayPayment(orderPayload);
            } else {
                // Handle other payment methods (cash_on_delivery, qr_code, etc.)
                await handleRegularOrder(orderPayload);
            }
        } catch (error) {
            const errorMessage =
                error.response?.data?.message ||
                error.response?.data?.error ||
                "Failed to create order. Please try again.";
            Alert.alert("Order Failed", errorMessage);
        } finally {
            submitting.current = false;
            setLoading(false);
        }
    };

    const handleRegularOrder = async (orderPayload) => {
        const response = await apiService.createOrder(orderPayload);

        // Check if order creation was successful
        if (!response || !response.data) {
            throw new Error('Order creation failed - no response data');
        }

        if (response.status === 201 || response.status === 200) {
            const orderData = response.data?.data;
            const orderId = orderData?.order?.order_id;
            if (!orderId) throw new Error("The server did not return an order ID.");

            Alert.alert(
                "Đã đặt hàng thành công!",
                `Đơn hàng của bạn đã được tạo. Mã đơn hàng: ${orderId}`,
                [
                    {
                        text: "Tiếp tục mua sắm",
                        onPress: () => navigation.navigate("HomeScreen"),
                    },
                ]
            );
        } else {
            // Handle non-success status codes
            const errorMessage = response.data?.message ||
                               response.data?.error ||
                               `Order creation failed with status ${response.status}`;
            throw new Error(errorMessage);
        }
    };

    const handleZaloPayPayment = async (orderPayload) => {
        try {
            const orderResponse = await apiService.createOrder(orderPayload);

            // Check if order creation was successful
            if (!orderResponse || !orderResponse.data) {
                throw new Error('Order creation failed - no response data');
            }

            if (orderResponse.status === 201 || orderResponse.status === 200) {
                const orderData = orderResponse.data?.data;
                const order = orderData?.order;
                const paymentTransaction = orderData?.payment_transaction;

                const orderId = order?.order_id;
                if (!orderId) {
                    throw new Error('Order created but no order ID received');
                }


                // Get ZaloPay URL from the order response (backend creates it automatically)
                const zaloPayUrl = paymentTransaction?.order_url ||
                                  paymentTransaction?.gateway_response?.order_url;
                const appTransId = paymentTransaction?.app_trans_id ||
                                  paymentTransaction?.gateway_response?.app_trans_id;

                if (!zaloPayUrl) {
                    throw new Error('ZaloPay payment URL not received from backend');
                }


                if (!appTransId) throw new Error("The backend did not return a payment transaction ID.");

                navigation.replace("ZaloPayStatusScreen", { orderId, appTransId, description: `Payment for order #${orderId}` });
                await ZaloPayService.openPayment(zaloPayUrl);
            } else {
                // Handle non-success status codes
                const errorMessage = orderResponse.data?.message ||
                                   orderResponse.data?.error ||
                                   `Order creation failed with status ${orderResponse.status}`;
                throw new Error(errorMessage);
            }
        } catch (error) {
            // Check for specific error cases
            let errorMessage = "Không thể tạo thanh toán ZaloPay";

            if (error.message?.includes('not found') || error.message?.includes('404')) {
                errorMessage = "Đơn hàng chưa sẵn sàng. Vui lòng thử lại sau vài giây.";
            } else if (error.message?.includes('already')) {
                errorMessage = "Giỏ hàng đã được thanh toán";
            } else if (error.response?.status === 404) {
                errorMessage = "Đơn hàng không tồn tại hoặc chưa được xử lý xong";
            } else if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
            } else if (error.message) {
                errorMessage = error.message;
            }

            Alert.alert(
                "Lỗi thanh toán",
                errorMessage,
                [
                    {
                        text: "Quay lại giỏ hàng",
                        onPress: () => navigation.navigate("CartScreen"),
                    },
                ]
            );
        }
    };

    const renderOrderItem = ({ item, index }) => (
        <View key={index} style={styles.orderItem}>
            <Image
                source={{ uri: `${API_BASE_URL}${item.image_url}` }}
                style={styles.itemImage}
                resizeMode="cover"
            />
            <View style={styles.itemDetails}>
                <Text style={styles.itemName} numberOfLines={2}>
                    {item.product_name}
                </Text>
                <Text style={styles.itemPrice}>
                    {formatPrice(item.unit_price)}
                </Text>
                <Text style={styles.itemQuantity}>
                    Số lượng: {item.quantity}
                </Text>
            </View>
            <View style={styles.itemTotal}>
                <Text style={styles.itemTotalText}>
                    {formatPrice(item.unit_price * item.quantity)}
                </Text>
            </View>
        </View>
    );

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={Colors.primary} />
                <Text style={styles.loadingText}>
                    Đang tạo đơn hàng của bạn...
                </Text>
            </View>
        );
    }

    const formatPrice = (price) => {
        return new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND",
        }).format(price);
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView style={styles.scrollView}>
                <View style={styles.header}>
                    <TouchableOpacity
                        onPress={() => navigation.goBack()}
                        style={styles.backButton}
                    >
                        <Feather
                            name="arrow-left"
                            size={24}
                            color={Colors.blackColor}
                        />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Xác nhận đơn hàng</Text>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Các mặt hàng</Text>
                    {orderItems.map((item, index) =>
                        renderOrderItem({ item, index })
                    )}
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        Thông tin vận chuyển
                    </Text>

                    <View style={styles.inputContainer}>
                        <Text style={styles.inputLabel}>
                            Địa chỉ giao hàng *
                        </Text>
                        <TextInput
                            style={styles.textInput}
                            value={orderData.shipping_address}
                            onChangeText={(value) =>
                                handleInputChange("shipping_address", value)
                            }
                            placeholder="Nhập địa chỉ đầy đủ của bạn"
                            multiline={true}
                            numberOfLines={2}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.inputLabel}>Thành phố *</Text>
                        <TextInput
                            style={styles.textInput}
                            value={orderData.shipping_city}
                            onChangeText={(value) =>
                                handleInputChange("shipping_city", value)
                            }
                            placeholder="Nhập thành phố của bạn"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.inputLabel}>Số điện thoại *</Text>
                        <TextInput
                            style={styles.textInput}
                            value={orderData.shipping_phone}
                            onChangeText={(value) =>
                                handleInputChange("shipping_phone", value)
                            }
                            placeholder="Nhập số điện thoại của bạn"
                            keyboardType="decimal-pad"
                            maxLength={10}
                        />
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        Phương thức thanh toán
                    </Text>

                    <TouchableOpacity
                        style={[
                            styles.paymentOption,
                            orderData.payment_method === "qr_code" &&
                                styles.selectedPayment,
                        ]}
                        onPress={() =>
                            handleInputChange("payment_method", "qr_code")
                        }
                    >
                        <AntDesign
                            name="qrcode"
                            size={24}
                            color={Colors.primary}
                        />
                        <View style={styles.paymentDetails}>
                            <Text style={styles.paymentText}>
                                Quét mã QR để thanh toán
                            </Text>
                            <Text style={styles.paymentSubtext}>
                                Thanh toán nhanh chóng và an toàn
                            </Text>
                        </View>
                        {orderData.payment_method === "qr_code" && (
                            <Feather
                                name="check-circle"
                                size={20}
                                color={Colors.success}
                            />
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.paymentOption,
                            orderData.payment_method === "zalopay" &&
                                styles.selectedPayment,
                        ]}
                        onPress={() =>
                            handleInputChange("payment_method", "zalopay")
                        }
                    >
                        <FontAwesome5
                            name="mobile-alt"
                            size={24}
                            color="#0068FF"
                        />
                        <View style={styles.paymentDetails}>
                            <Text style={styles.paymentText}>
                                Thanh toán bằng ZaloPay
                            </Text>
                            <Text style={styles.paymentSubtext}>
                                Ví kỹ thuật số an toàn
                            </Text>
                        </View>
                        {orderData.payment_method === "zalopay" && (
                            <Feather
                                name="check-circle"
                                size={20}
                                color={Colors.success}
                            />
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.paymentOption,
                            orderData.payment_method === "cash_on_delivery" &&
                                styles.selectedPayment,
                        ]}
                        onPress={() =>
                            handleInputChange(
                                "payment_method",
                                "cash_on_delivery"
                            )
                        }
                    >
                        <MaterialIcons
                            name="money"
                            size={24}
                            color={Colors.success}
                        />
                        <View style={styles.paymentDetails}>
                            <Text style={styles.paymentText}>
                                Thanh toán khi nhận hàng
                            </Text>
                            <Text style={styles.paymentSubtext}>
                                Thanh toán khi nhận hàng
                            </Text>
                        </View>
                        {orderData.payment_method === "cash_on_delivery" && (
                            <Feather
                                name="check-circle"
                                size={20}
                                color={Colors.success}
                            />
                        )}
                    </TouchableOpacity>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        Ghi chú đơn hàng (Tùy chọn)
                    </Text>
                    <TextInput
                        style={[styles.textInput, styles.notesInput]}
                        value={orderData.notes}
                        onChangeText={(value) =>
                            handleInputChange("notes", value)
                        }
                        placeholder="Có bất kỳ hướng dẫn đặc biệt nào cho đơn hàng của bạn không..."
                        multiline={true}
                        numberOfLines={3}
                    />
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Tóm tắt đơn hàng</Text>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>
                            Mặt hàng ({orderItems.length})
                        </Text>
                        <Text style={styles.summaryValue}>
                            {formatPrice(totalAmount)}
                        </Text>
                    </View>
                    <Text style={styles.summaryLabel}>Shipping cost is confirmed by the store.</Text>
                    <View style={[styles.summaryRow, styles.totalRow]}>
                        <Text style={styles.totalLabel}>Tổng cộng</Text>
                        <Text style={styles.totalValue}>
                            {formatPrice(totalAmount)}
                        </Text>
                    </View>
                </View>
            </ScrollView>

            <View style={styles.bottomContainer}>
                <TouchableOpacity
                    style={styles.placeOrderButton}
                    onPress={createOrder}
                    disabled={loading || orderStarted}
                >
                    <Text style={styles.placeOrderText}>
                        {orderStarted ? "Đang xử lý đơn hàng…" : `Đặt hàng - ${formatPrice(totalAmount)}`}
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.whiteBgColor,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: Colors.whiteBgColor,
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: Colors.textSecondary,
    },
    scrollView: {
        flex: 1,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        padding: 16,
    },
    backButton: {
        marginRight: 16,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: Colors.blackColor,
        flex: 1,
        textAlign: "center",
    },
    section: {
        backgroundColor: Colors.whiteColor,
        margin: 8,
        padding: 16,
        borderRadius: 8,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "600",
        marginBottom: 12,
        color: Colors.blackColor,
    },
    orderItem: {
        flexDirection: "row",
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: Colors.borderColor,
    },
    itemImage: {
        width: 60,
        height: 60,
        borderRadius: 8,
        marginRight: 12,
    },
    itemDetails: {
        flex: 1,
        justifyContent: "space-between",
    },
    itemName: {
        fontSize: 14,
        fontWeight: "500",
        color: Colors.blackColor,
    },
    itemPrice: {
        fontSize: 14,
        color: Colors.primary,
        fontWeight: "600",
    },
    itemQuantity: {
        fontSize: 14,
        color: Colors.textSecondary,
    },
    itemTotal: {
        alignItems: "flex-end",
        justifyContent: "center",
    },
    itemTotalText: {
        fontSize: 14,
        fontWeight: "600",
        color: Colors.blackColor,
    },
    inputContainer: {
        marginBottom: 16,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: "500",
        marginBottom: 8,
        color: Colors.blackColor,
    },
    textInput: {
        borderWidth: 1,
        borderColor: Colors.borderColor,
        borderRadius: 8,
        padding: 12,
        fontSize: 14,
        color: Colors.blackColor,
    },
    notesInput: {
        height: 80,
        textAlignVertical: "top",
    },
    paymentOption: {
        flexDirection: "row",
        alignItems: "center",
        padding: 12,
        borderWidth: 1,
        borderColor: Colors.borderColor,
        borderRadius: 8,
        marginBottom: 8,
    },
    selectedPayment: {
        borderColor: Colors.primary,
        backgroundColor: Colors.primary + "10",
    },
    paymentText: {
        flex: 1,
        fontSize: 14,
        marginLeft: 12,
        color: Colors.blackColor,
    },
    summaryRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 8,
    },
    summaryLabel: {
        fontSize: 14,
        color: Colors.textSecondary,
    },
    summaryValue: {
        fontSize: 14,
        color: Colors.blackColor,
    },
    totalRow: {
        borderTopWidth: 1,
        borderTopColor: Colors.borderColor,
        paddingTop: 8,
        marginTop: 8,
    },
    totalLabel: {
        fontSize: 16,
        fontWeight: "600",
        color: Colors.blackColor,
    },
    totalValue: {
        fontSize: 16,
        fontWeight: "600",
        color: Colors.primary,
    },
    bottomContainer: {
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: Colors.borderColor,
        backgroundColor: Colors.whiteColor,
    },
    placeOrderButton: {
        backgroundColor: Colors.primary,
        padding: 16,
        borderRadius: 8,
        alignItems: "center",
    },
    placeOrderText: {
        color: Colors.whiteColor,
        fontSize: 16,
        fontWeight: "600",
    },
    // Shipping method styles
    shippingOption: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 16,
        borderWidth: 1,
        borderColor: Colors.borderColor,
        borderRadius: 8,
        marginBottom: 12,
        backgroundColor: Colors.whiteColor,
    },
    selectedShipping: {
        borderColor: Colors.primary,
        backgroundColor: Colors.primary + "10",
    },
    shippingInfo: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
    },
    shippingDetails: {
        marginLeft: 12,
        flex: 1,
    },
    shippingName: {
        fontSize: 16,
        fontWeight: "600",
        color: Colors.blackColor,
        marginBottom: 2,
    },
    shippingTime: {
        fontSize: 12,
        color: Colors.textSecondary,
    },
    shippingRight: {
        alignItems: "flex-end",
    },
    shippingPrice: {
        fontSize: 14,
        fontWeight: "600",
        color: Colors.primary,
        marginBottom: 4,
    },
    // Enhanced payment method styles
    paymentDetails: {
        flex: 1,
        marginLeft: 12,
    },
    paymentSubtext: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginTop: 2,
    },
});

export default OrderScreen;
