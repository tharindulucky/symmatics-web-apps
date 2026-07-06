import { authorizeRequest } from "../auth/authorize.js";
import { jsonResponse } from "./response.js";

const getRoutePath = (event, method) => {
    if (event.routeKey?.startsWith(`${method} `)) {
        return event.routeKey.replace(`${method} `, "");
    }

    return event.rawPath;
};

export const createApiHandler = (routes, serviceName) => async (event) => {
    const method = event.requestContext?.http?.method;
    const routeKey = `${method} ${getRoutePath(event, method)}`;
    console.log(`Processing ${serviceName} request: ${routeKey}`);

    const action = routes[routeKey];
    if (!action) return jsonResponse(404, { error: "Route not found." });

    try {
        const claims = await authorizeRequest(event);
        if (!claims) {
            return jsonResponse(
                401,
                { error: "A valid access token is required." },
                { "WWW-Authenticate": "Bearer" }
            );
        }

        return await action(event, { claims });
    } catch (error) {
        console.error(`${serviceName} handler error:`, error);

        if (error.message === "Request body must be valid JSON.") {
            return jsonResponse(400, { error: error.message });
        }

        return jsonResponse(500, { error: "Internal server error." });
    }
};
