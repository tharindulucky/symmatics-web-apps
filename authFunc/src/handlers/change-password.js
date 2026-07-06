import { CognitoIdentityProviderClient, ChangePasswordCommand } from "@aws-sdk/client-cognito-identity-provider";

const client = new CognitoIdentityProviderClient({});
const clientId = process.env.COGNITO_CLIENT_ID;

export const handleChangePassword = async (accessToken, body) => {

    // 2. Extract passwords from Body
    const { oldPassword, newPassword } = body;

    try {
        const command = new ChangePasswordCommand({
            AccessToken: accessToken,
            PreviousPassword: oldPassword,
            ProposedPassword: newPassword,
        });

        await client.send(command);
        return {
            statusCode: 200,
            body: JSON.stringify({ message: "Password changed successfully" })
        };
    } catch (err) {
        console.error("Change Password Error:", err);
        return {
            statusCode: 400,
            body: JSON.stringify({ error: err.message })
        };
    }
};