import { CognitoJwtVerifier } from "aws-jwt-verify";

const userPoolId = process.env.COGNITO_USER_POOL_ID;
const clientId = process.env.COGNITO_CLIENT_ID;
const verifier = userPoolId && clientId ? CognitoJwtVerifier.create({
    userPoolId,
    clientId,
    tokenUse: "access"
}) : null;

const getBearerToken = (event) => {
    const authorization = event.headers?.authorization || event.headers?.Authorization;

    if (!authorization?.startsWith("Bearer ")) {
        return null;
    }

    return authorization.slice("Bearer ".length).trim() || null;
};

export const authorizeRequest = async (event) => {
    const gatewayClaims = event.requestContext?.authorizer?.jwt?.claims;

    if (gatewayClaims?.sub) {
        return gatewayClaims;
    }

    const accessToken = getBearerToken(event);

    if (!accessToken || !verifier) {
        return null;
    }

    try {
        return await verifier.verify(accessToken);
    } catch (error) {
        console.warn(`Access token verification failed: ${error.message}`);
        return null;
    }
};

