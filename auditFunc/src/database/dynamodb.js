import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

const endpoint = process.env.DYNAMODB_ENDPOINT;
const config = endpoint ? {
    endpoint,
    region: process.env.AWS_REGION || "local",
    credentials: {
        accessKeyId: "local",
        secretAccessKey: "local"
    }
} : {};

console.log(`DynamoDB target: ${endpoint || "AWS"}`);

export const dynamoClient = DynamoDBDocumentClient.from(new DynamoDBClient(config));
