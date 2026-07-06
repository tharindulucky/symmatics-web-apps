export const RESPONSE_HEADERS = {
    "Content-Type": "application/json"
};

export const jsonResponse = (statusCode, body, additionalHeaders = {}) => ({
    statusCode,
    headers: {
        ...RESPONSE_HEADERS,
        ...additionalHeaders
    },
    body: JSON.stringify(body)
});
