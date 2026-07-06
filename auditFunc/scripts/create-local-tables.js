import {
    CreateTableCommand,
    DynamoDBClient,
    ListTablesCommand
} from "@aws-sdk/client-dynamodb";

const endpoint = process.env.DYNAMODB_LOCAL_ENDPOINT || "http://localhost:8000";
const tableNames = [
    process.env.CATEGORY_TABLE_NAME || "symmatics-winston-categories",
    process.env.MONTH_TABLE_NAME || "symmatics-winston-months",
    process.env.INCOME_TABLE_NAME || "symmatics-winston-incomes",
    process.env.EXPENSE_TABLE_NAME || "symmatics-winston-expenses"
];
const maxConnectionAttempts = 30;

const client = new DynamoDBClient({
    endpoint,
    region: "local",
    credentials: {
        accessKeyId: "local",
        secretAccessKey: "local"
    }
});

const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

const waitForDynamoDb = async () => {
    for (let attempt = 1; attempt <= maxConnectionAttempts; attempt += 1) {
        try {
            await client.send(new ListTablesCommand({ Limit: 1 }));
            return;
        } catch (error) {
            if (attempt === maxConnectionAttempts) {
                throw error;
            }

            await wait(1000);
        }
    }
};

const createTable = async (tableName) => {
    try {
        await client.send(new CreateTableCommand({
            TableName: tableName,
            BillingMode: "PAY_PER_REQUEST",
            AttributeDefinitions: [
                { AttributeName: "id", AttributeType: "S" }
            ],
            KeySchema: [
                { AttributeName: "id", KeyType: "HASH" }
            ]
        }));

        console.log(`Created local table: ${tableName}`);
    } catch (error) {
        if (error.name === "ResourceInUseException") {
            console.log(`Local table already exists: ${tableName}`);
            return;
        }

        throw error;
    }
};

await waitForDynamoDb();
for (const tableName of tableNames) {
    await createTable(tableName);
}
