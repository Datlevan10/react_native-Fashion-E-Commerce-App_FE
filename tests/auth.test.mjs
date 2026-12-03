import test from 'node:test';
import assert from 'node:assert/strict';
import { isAccessTokenExpired, resolveSessionRole } from '../src/utils/authSession.js';

test('resolves customer legacy sessions and keeps explicit staff/admin roles', () => {
    assert.equal(resolveSessionRole(null, true), 'customer');
    assert.equal(resolveSessionRole('staff', true), 'staff');
    assert.equal(resolveSessionRole('admin', true), 'admin');
    assert.equal(resolveSessionRole(null, false), null);
});

test('treats missing, malformed, and elapsed expiry values as expired', () => {
    assert.equal(isAccessTokenExpired(null, 100), true);
    assert.equal(isAccessTokenExpired('not-a-time', 100), true);
    assert.equal(isAccessTokenExpired(100, 100), true);
    assert.equal(isAccessTokenExpired(101, 100), false);
});
