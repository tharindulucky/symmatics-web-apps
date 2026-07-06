import { CognitoIdentityProviderClient, ConfirmSignUpCommand } from "@aws-sdk/client-cognito-identity-provider";

const client = new CognitoIdentityProviderClient({});
const ClientId = process.env.COGNITO_CLIENT_ID;

export const handleVerifyEmail = async (body, headers) => {
    const { email, code } = body;

    if (!email || !code) {
        return {
            statusCode: 400,
            headers,
            body: JSON.stringify({ error: "Email and verification code are required." })
        };
    }

    try {
        await client.send(new ConfirmSignUpCommand({
            ClientId,
            Username: email,
            ConfirmationCode: code
        }));

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({ message: "Email verification successful. Account is active." })
        };
    } catch (err) {
        console.error("Verification Error:", err);
        return {
            statusCode: 400,
            headers,
            body: JSON.stringify({ error: err.message || "Verification failed." })
        };
    }
};