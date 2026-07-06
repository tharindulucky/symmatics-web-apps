import { DeleteCommand, GetCommand, PutCommand, ScanCommand } from "@aws-sdk/lib-dynamodb";
import { dynamoClient } from "./dynamodb.js";

const buildOwnedFilter = (entityType, userId, matches = {}) => {
    const names = {
        "#entityType": "entityType",
        "#userId": "userId",
        "#deleted": "deleted"
    };
    const values = {
        ":entityType": entityType,
        ":userId": userId,
        ":false": false
    };
    const parts = [
        "#entityType = :entityType",
        "#userId = :userId",
        "(attribute_not_exists(#deleted) OR #deleted = :false)"
    ];

    Object.entries(matches).forEach(([field, value], index) => {
        names[`#match${index}`] = field;
        values[`:match${index}`] = value;
        parts.push(`#match${index} = :match${index}`);
    });

    return { names, values, parts };
};

export const getOwnedRecord = async ({ tableName, entityType, id, userId }) => {
    const response = await dynamoClient.send(new GetCommand({ TableName: tableName, Key: { id } }));
    const record = response.Item;

    return record?.entityType === entityType && record.userId === userId && record.deleted !== true
        ? record
        : null;
};

export const listOwnedRecords = async ({ tableName, entityType, userId, matches = {}, limit = 100 }) => {
    const records = [];
    let lastEvaluatedKey;
    const filter = buildOwnedFilter(entityType, userId, matches);

    do {
        const response = await dynamoClient.send(new ScanCommand({
            TableName: tableName,
            FilterExpression: filter.parts.join(" AND "),
            ExpressionAttributeNames: filter.names,
            ExpressionAttributeValues: filter.values,
            ExclusiveStartKey: lastEvaluatedKey
        }));
        records.push(...(response.Items || []));
        lastEvaluatedKey = response.LastEvaluatedKey;
    } while (lastEvaluatedKey && records.length < limit);

    return records.slice(0, limit);
};

export const ownedRecordExists = async ({
    tableName,
    entityType,
    userId,
    matches,
    excludedId
}) => {
    let lastEvaluatedKey;
    const filter = buildOwnedFilter(entityType, userId, matches);

    if (excludedId) {
        filter.names["#id"] = "id";
        filter.values[":excludedId"] = excludedId;
        filter.parts.push("#id <> :excludedId");
    }

    do {
        const response = await dynamoClient.send(new ScanCommand({
            TableName: tableName,
            FilterExpression: filter.parts.join(" AND "),
            ExpressionAttributeNames: filter.names,
            ExpressionAttributeValues: filter.values,
            ProjectionExpression: "id",
            ExclusiveStartKey: lastEvaluatedKey
        }));
        if (response.Items?.length) return true;
        lastEvaluatedKey = response.LastEvaluatedKey;
    } while (lastEvaluatedKey);

    return false;
};

export const createRecord = (tableName, record) => dynamoClient.send(new PutCommand({
    TableName: tableName,
    Item: record,
    ConditionExpression: "attribute_not_exists(id)"
}));

export const replaceActiveRecord = (tableName, record) => dynamoClient.send(new PutCommand({
    TableName: tableName,
    Item: record,
    ConditionExpression: "attribute_exists(id) AND (attribute_not_exists(#deleted) OR #deleted = :false)",
    ExpressionAttributeNames: { "#deleted": "deleted" },
    ExpressionAttributeValues: { ":false": false }
}));

export const deleteOwnedRecord = ({ tableName, entityType, id, userId }) => dynamoClient.send(
    new DeleteCommand({
        TableName: tableName,
        Key: { id },
        ConditionExpression: "#entityType = :entityType AND #userId = :userId",
        ExpressionAttributeNames: {
            "#entityType": "entityType",
            "#userId": "userId"
        },
        ExpressionAttributeValues: {
            ":entityType": entityType,
            ":userId": userId
        }
    })
);
