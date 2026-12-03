import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCartTotal, normalizeCartItem, validateCheckout } from '../src/utils/commerce.js';

test('normalizes backend cart fields and computes line totals', () => {
    const item = normalizeCartItem({ cart_detail_id: 9, unit_price: '12.5', quantity: '3' });
    assert.equal(item.new_price, 12.5);
    assert.equal(item.total_price, 37.5);
    assert.equal(calculateCartTotal([item]), 37.5);
});

test('cart totals include selected rows only', () => {
    const items = [
        { cart_detail_id: 1, unit_price: 10, quantity: 2 },
        { cart_detail_id: 2, new_price: 5, quantity: 3 },
    ];
    assert.equal(calculateCartTotal(items, [2]), 15);
});

test('checkout requires cart, customer, item IDs, address, phone, and payment method', () => {
    const base = {
        cartId: 1,
        customerId: 2,
        items: [{ cart_detail_id: 3, unit_price: 100, quantity: 1 }],
        address: '1 Main St',
        city: 'Hanoi',
        phone: '+84 123456789',
        paymentMethod: 'cash_on_delivery',
    };
    assert.equal(validateCheckout(base), null);
    for (const key of ['cartId', 'customerId', 'address', 'phone', 'paymentMethod']) {
        const invalid = { ...base, [key]: '' };
        assert.equal(typeof validateCheckout(invalid), 'string');
    }
    assert.equal(
        typeof validateCheckout({ ...base, items: [{ ...base.items[0], cart_detail_id: null }] }),
        'string',
    );
});
