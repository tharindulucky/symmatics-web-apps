export const parseJsonBody = (event) => {
    if (!event.body) return {};

    try {
        return JSON.parse(event.body);
    } catch {
        throw new Error("Request body must be valid JSON.");
    }
};

export const getPathParameter = (event, name) => event.pathParameters?.[name];
