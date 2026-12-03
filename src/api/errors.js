/** Normalize the Axios error fields used by screens without hiding raw details. */
function normalizeApiError(error) {
    const body = error?.response?.data;
    const status = error?.response?.status;
    const isCancelled = error?.code === 'ERR_CANCELED';
    const isTimeout = ['ECONNABORTED', 'ETIMEDOUT'].includes(error?.code);
    const fieldErrors = body?.errors && typeof body.errors === 'object' ? body.errors : {};

    return {
        message:
            body?.message ||
            body?.error ||
            (isTimeout ? 'The request timed out.' : null) ||
            (isCancelled ? 'The request was cancelled.' : null) ||
            (status ? `Request failed with status ${status}.` : 'Unable to reach the server.'),
        status: Number.isFinite(status) ? status : null,
        code: body?.code || error?.code || null,
        fieldErrors,
        isCancelled,
        isTimeout,
        isNetworkError: !error?.response && !isCancelled && !isTimeout,
    };
}

module.exports = { normalizeApiError };
