import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeApiError } from '../src/api/errors.js';

test('normalizes backend validation and network failures without hiding status', () => {
    const validation = normalizeApiError({
        response: {
            status: 422,
            data: { message: 'Validation failed', errors: { phone: ['Invalid'] } },
        },
    });
    assert.equal(validation.status, 422);
    assert.equal(validation.message, 'Validation failed');
    assert.deepEqual(validation.fieldErrors, { phone: ['Invalid'] });

    const network = normalizeApiError({ code: 'ERR_NETWORK' });
    assert.equal(network.isNetworkError, true);
});
