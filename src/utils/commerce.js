function normalizeCartItem(item) {
    const unitPrice = Number(item.unit_price ?? item.new_price ?? item.newPrice ?? 0);
    const quantity = Number(item.quantity ?? 1);
    return {
        ...item,
        cart_detail_id: item.cart_detail_id ?? item.id ?? null,
        unit_price: unitPrice,
        new_price: unitPrice,
        quantity,
        total_price: Number(item.total_price ?? unitPrice * quantity),
        color: item.color ?? null,
        size: item.size ?? null,
    };
}

function calculateCartTotal(items, selectedIds = null) {
    return items.reduce((total, raw) => {
        const item = normalizeCartItem(raw);
        if (selectedIds && !selectedIds.includes(item.cart_detail_id)) return total;
        return total + item.unit_price * item.quantity;
    }, 0);
}

function validateCheckout({ cartId, customerId, items, address, city, phone, paymentMethod }) {
    if (!customerId) return 'Please sign in to place an order.';
    if (!cartId) return 'Your cart is unavailable. Refresh the cart and try again.';
    if (!Array.isArray(items) || items.length === 0) return 'Select at least one item to continue.';
    if (!address?.trim() || !city?.trim()) return 'Enter a complete shipping address.';
    if (!/^\+?[0-9\s()-]{8,20}$/.test(phone?.trim() || '')) return 'Enter a valid phone number.';
    if (!paymentMethod) return 'Select a payment method.';
    if (
        items.some(
            (item) =>
                !item.cart_detail_id ||
                !Number.isFinite(Number(item.quantity)) ||
                Number(item.quantity) < 1 ||
                !Number.isFinite(Number(item.unit_price ?? item.new_price)) ||
                Number(item.unit_price ?? item.new_price) < 0,
        )
    ) {
        return 'One or more cart items are invalid. Refresh your cart and try again.';
    }
    return null;
}

function buildOrderPayload({
    cartId,
    customerId,
    items,
    address,
    city,
    phone,
    paymentMethod,
    notes,
}) {
    const error = validateCheckout({
        cartId,
        customerId,
        items,
        address,
        city,
        phone,
        paymentMethod,
    });
    if (error) throw new Error(error);
    return {
        cart_id: cartId,
        customer_id: customerId,
        payment_method: paymentMethod,
        shipping_address: `${address.trim()}, ${city.trim()}`,
        shipping_phone: phone.trim(),
        cart_detail_ids: items.map((item) => item.cart_detail_id),
        ...(notes?.trim() ? { notes: notes.trim() } : {}),
    };
}

module.exports = { normalizeCartItem, calculateCartTotal, validateCheckout, buildOrderPayload };
