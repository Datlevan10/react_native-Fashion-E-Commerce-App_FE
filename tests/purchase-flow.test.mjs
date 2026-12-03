import test from 'node:test';
import assert from 'node:assert/strict';
import { buildOrderPayload, normalizeCartItem } from '../src/utils/commerce.js';

test('purchase flow carries one valid selected cart row into the backend order contract', () => {
    // Product detail adds the selection to the customer's cart; the server response supplies IDs and price.
    const serverCartItem = normalizeCartItem({
        cart_detail_id: 'detail-7',
        cart_id: 'cart-2',
        product_id: 42,
        unit_price: '149000',
        quantity: 1,
        color: 'black',
        size: 'M',
    });
    const payload = buildOrderPayload({
        cartId: serverCartItem.cart_id,
        customerId: 'customer-3',
        items: [serverCartItem],
        address: '12 Example Street',
        city: 'Da Nang',
        phone: '+84 123456789',
        paymentMethod: 'cash_on_delivery',
        notes: '',
    });
    assert.deepEqual(payload, {
        cart_id: 'cart-2',
        customer_id: 'customer-3',
        payment_method: 'cash_on_delivery',
        shipping_address: '12 Example Street, Da Nang',
        shipping_phone: '+84 123456789',
        cart_detail_ids: ['detail-7'],
    });
    assert.equal('unit_price' in payload, false);
    assert.equal('total_amount' in payload, false);
});
