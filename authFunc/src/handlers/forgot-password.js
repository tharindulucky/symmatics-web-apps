import { CognitoIdentityProviderClient, ForgotPasswordCommand } from "@aws-sdk/client-cognito-identity-provider";

const client = new CognitoIdentityProviderClient({});
const clientId = process.env.COGNITO_CLIENT_ID;

// 1. Trigger the reset: User provides email, they get a code via SES
export const handleForgotPassword = async (body) => {
    const { email } = body;
    const command = new ForgotPasswordCommand({
        ClientId: clientId,
        Username: email,
    });
    return await client.send(command);
};