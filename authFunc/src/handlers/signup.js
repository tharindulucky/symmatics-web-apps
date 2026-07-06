import { CognitoIdentityProviderClient, SignUpCommand } from "@aws-sdk/client-cognito-identity-provider";

const client = new CognitoIdentityProviderClient({ region: "ap-south-1" });
const ClientId = process.env.COGNITO_CLIENT_ID;

export const handleSignup = async (body) => {
    const { email, password } = body;
    // Add this debug log
    console.log("DEBUG: COGNITO_CLIENT_ID value is:", process.env.COGNITO_CLIENT_ID);


    try {
        const response = await client.send(new SignUpCommand({
            ClientId,
            Username: email,
            Password: password,
            UserAttributes: [{ Name: "email", Value: email }]
        }));

        return {
            statusCode: 201,
            body: JSON.stringify({ status: "success", userSub: response.UserSub })
        };
    } catch (err) {
        console.error(err);
        return {
            statusCode: 400,
            body: JSON.stringify({ error: err.message })
        };
    }
};