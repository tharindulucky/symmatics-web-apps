import { handleSignup } from './handlers/signup.js';
import { handleSignin } from './handlers/signin.js';
import { handleVerifyEmail } from './handlers/verify.js';
import { handleForgotPassword } from './handlers/forgot-password.js';
import { handleResetPassword } from './handlers/reset-password.js';
import { handleChangePassword } from './handlers/change-password.js';
import { handleCustomMessage } from './handlers/auth-emails.js';

export const handler = async (event) => {
    if (event.triggerSource?.startsWith("CustomMessage_")) {
        console.log(`Processing Cognito custom message trigger: ${event.triggerSource}`);
        return await handleCustomMessage(event);
    }

    console.log(`Processing request : ${event.rawPath}`);

    // Parse the incoming request body safely
    const body = event.body ? JSON.parse(event.body) : {};
    const headers = event.headers || {};

    const authHeader = headers.Authorization || headers.authorization;
    const accessToken = authHeader?.replace("Bearer ", "");

    // Standard JSON response headers required by API Gateway HttpApi
    const responseHeaders = {
        "Content-Type": "application/json"
    };

    const routes = {
        '/auth/api/v1/signup': handleSignup,
        '/auth/api/v1/signin': handleSignin,
        '/auth/api/v1/verify-email': handleVerifyEmail,
        '/auth/api/v1/forgot-password': handleForgotPassword,
        '/auth/api/v1/reset-password': handleResetPassword,
        '/auth/api/v1/change-password': handleChangePassword,
    };

    const protectedRoutes = [
        '/auth/api/v1/change-password'
    ];

    const action = routes[event.rawPath];

    if (!action) {
        return {
            statusCode: 404,
            headers: responseHeaders,
            body: JSON.stringify({ error: "Route not found" })
        };
    }

    if (protectedRoutes.includes(event.rawPath) && !accessToken) {
        return { statusCode: 401, body: JSON.stringify({ error: "Unauthorized" }) };
    }

    if(protectedRoutes.includes(event.rawPath)){
        return await action(accessToken, body, responseHeaders);
    }else{
        return await action(body, responseHeaders);
    }


};
