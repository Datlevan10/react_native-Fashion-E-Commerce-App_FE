const ROLES = ['customer', 'staff', 'admin'];

function resolveSessionRole(storedRole, hasLegacyCustomerToken = false) {
    if (ROLES.includes(storedRole)) return storedRole;
    return hasLegacyCustomerToken ? 'customer' : null;
}

function isAccessTokenExpired(expiryTime, now = Date.now()) {
    if (expiryTime === null || expiryTime === undefined || expiryTime === '') return true;
    const expiry = Number(expiryTime);
    return !Number.isFinite(expiry) || now >= expiry;
}

module.exports = { isAccessTokenExpired, resolveSessionRole };
