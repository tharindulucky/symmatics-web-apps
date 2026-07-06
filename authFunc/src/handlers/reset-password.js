import { CognitoIdentityProviderClient, ForgotPasswordCommand, ConfirmForgotPasswordCommand } from "@aws-sdk/client-cognito-identity-provider";

const client = new CognitoIdentityProviderClient({});
const clientId = process.env.COGNITO_CLIENT_ID;

export const handleResetPassword = async (body) => {
    const { email, code, newPassword } = body;
    const command = new ConfirmForgotPasswordCommand({
        ClientId: clientId,
        Username: email,
        ConfirmationCode: code,
        Password: newPassword,
    });
    return await client.send(command);
};