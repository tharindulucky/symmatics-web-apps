import { CognitoIdentityProviderClient, InitiateAuthCommand } from "@aws-sdk/client-cognito-identity-provider";

const client = new CognitoIdentityProviderClient({});
const ClientId = process.env.COGNITO_CLIENT_ID;

export const handleSignin = async (body, headers) => {
    const { email, password } = body;

    if (!email || !password) {
        return {
            statusCode: 400,
            headers,
            body: JSON.stringify({ error: "Email and password are required." })
        };
    }

    try {
        const response = await client.send(new InitiateAuthCommand({
            AuthFlow: "USER_PASSWORD_AUTH",
            ClientId,
            AuthParameters: {
                USERNAME: email,
                PASSWORD: password
            }
        }));

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                message: "Authentication successful",
                tokens: response.AuthenticationResult
            })
        };
    } catch (err) {
        console.error("Sign-in Error:", err);
        return {
            statusCode: 401,
            headers,
            body: JSON.stringify({ error: err.message || "Authentication failed." })
        };
    }
};