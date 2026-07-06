import { randomUUID } from "node:crypto";
import {
    createRecord,
    deleteOwnedRecord,
    getOwnedRecord,
    listOwnedRecords,
    ownedRecordExists,
    replaceActiveRecord
} from "../database/entity-store.js";
import { getPathParameter, parseJsonBody } from "../http/request.js";
import { jsonResponse } from "../http/response.js";

const conditionalNotFound = (error) => error.name === "ConditionalCheckFailedException";

export const createOwnedCrudHandlers = ({
    tableName,
    entityType,
    entityName,
    collectionName,
    editableFields,
    optionalFields = [],
    normalize,
    validate,
    uniqueMatch,
    duplicateError,
    validateReferences,
    buildCreateInput = (body) => body,
    softDelete = false
}) => {
    const notFoundError = `${entityName} not found.`;
    const read = (id, userId) => getOwnedRecord({ tableName, entityType, id, userId });
    const validateRelated = validateReferences || (async () => null);

    const create = async (event, { claims }) => {
        const body = parseJsonBody(event);
        const input = normalize(buildCreateInput(body, event));
        const validationError = validate(input);
        if (validationError) return jsonResponse(400, { error: validationError });

        const referenceError = await validateRelated(input, claims.sub);
        if (referenceError) return jsonResponse(400, { error: referenceError });

        if (uniqueMatch && await ownedRecordExists({
            tableName,
            entityType,
            userId: claims.sub,
            matches: uniqueMatch(input)
        })) {
            return jsonResponse(409, { error: duplicateError });
        }

        const now = new Date().toISOString();
        const record = {
            id: randomUUID(),
            entityType,
            userId: claims.sub,
            ...input,
            ...(softDelete ? { deleted: false } : {}),
            createdAt: now,
            updatedAt: now
        };
        await createRecord(tableName, record);
        return jsonResponse(201, { message: `${entityName} created successfully.`, [entityName.toLowerCase()]: record });
    };

    const list = async (_event, { claims }) => jsonResponse(200, {
        [collectionName]: await listOwnedRecords({ tableName, entityType, userId: claims.sub })
    });

    const get = async (event, { claims }) => {
        const record = await read(getPathParameter(event, "id"), claims.sub);
        return record
            ? jsonResponse(200, { [entityName.toLowerCase()]: record })
            : jsonResponse(404, { error: notFoundError });
    };

    const update = async (event, { claims }) => {
        const id = getPathParameter(event, "id");
        const body = parseJsonBody(event);
        if (!editableFields.some((field) => Object.hasOwn(body, field))) {
            return jsonResponse(400, { error: `At least one editable ${entityName.toLowerCase()} field is required.` });
        }

        const current = await read(id, claims.sub);
        if (!current) return jsonResponse(404, { error: notFoundError });

        const normalized = normalize({ ...current, ...body });
        const validationError = validate(normalized);
        if (validationError) return jsonResponse(400, { error: validationError });

        const referenceError = await validateRelated(normalized, claims.sub);
        if (referenceError) return jsonResponse(400, { error: referenceError });

        if (uniqueMatch && await ownedRecordExists({
            tableName,
            entityType,
            userId: claims.sub,
            matches: uniqueMatch(normalized),
            excludedId: id
        })) {
            return jsonResponse(409, { error: duplicateError });
        }

        const updated = { ...current, ...normalized, updatedAt: new Date().toISOString() };
        optionalFields.forEach((field) => {
            if (Object.hasOwn(body, field) && normalized[field] === undefined) delete updated[field];
        });

        try {
            await replaceActiveRecord(tableName, updated);
        } catch (error) {
            if (conditionalNotFound(error)) return jsonResponse(404, { error: notFoundError });
            throw error;
        }
        return jsonResponse(200, { message: `${entityName} updated successfully.`, [entityName.toLowerCase()]: updated });
    };

    const remove = async (event, { claims }) => {
        const id = getPathParameter(event, "id");
        const record = await read(id, claims.sub);
        if (!record) return jsonResponse(404, { error: notFoundError });

        try {
            if (softDelete) {
                const now = new Date().toISOString();
                await replaceActiveRecord(tableName, {
                    ...record,
                    deleted: true,
                    updatedAt: now,
                    deletedAt: now
                });
            } else {
                await deleteOwnedRecord({ tableName, entityType, id, userId: claims.sub });
            }
        } catch (error) {
            if (conditionalNotFound(error)) return jsonResponse(404, { error: notFoundError });
            throw error;
        }
        return jsonResponse(200, { message: `${entityName} deleted successfully.` });
    };

    return { create, list, get, update, remove };
};
