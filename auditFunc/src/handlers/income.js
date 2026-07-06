import { getOwnedRecord } from "../database/entity-store.js";
import {
    INCOME_EDITABLE_FIELDS,
    INCOME_ENTITY,
    normalizeIncome,
    validateIncome
} from "../entities/income.js";
import { MONTH_ENTITY } from "../entities/month.js";
import { getPathParameter } from "../http/request.js";
import { createOwnedCrudHandlers } from "./create-owned-crud.js";

const validateReferences = async (income, userId) => {
    const month = await getOwnedRecord({
        tableName: process.env.MONTH_TABLE_NAME,
        entityType: MONTH_ENTITY,
        id: income.monthId,
        userId
    });
    return month ? null : "A valid monthId belonging to you is required.";
};

const handlers = createOwnedCrudHandlers({
    tableName: process.env.INCOME_TABLE_NAME,
    entityType: INCOME_ENTITY,
    entityName: "Income",
    collectionName: "incomes",
    editableFields: INCOME_EDITABLE_FIELDS,
    normalize: normalizeIncome,
    validate: validateIncome,
    uniqueMatch: ({ name }) => ({ name }),
    duplicateError: "You already have an income with this name.",
    validateReferences,
    buildCreateInput: (body, event) => ({
        ...body,
        monthId: getPathParameter(event, "monthId")
    })
});

export const handleCreateIncome = handlers.create;
export const handleListIncomes = handlers.list;
export const handleGetIncome = handlers.get;
export const handleUpdateIncome = handlers.update;
export const handleDeleteIncome = handlers.remove;
