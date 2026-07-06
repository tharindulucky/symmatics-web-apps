import { getOwnedRecord } from "../database/entity-store.js";
import { CATEGORY_ENTITY } from "../entities/category.js";
import {
    EXPENSE_EDITABLE_FIELDS,
    EXPENSE_ENTITY,
    normalizeExpense,
    validateExpense
} from "../entities/expense.js";
import { MONTH_ENTITY } from "../entities/month.js";
import { getPathParameter } from "../http/request.js";
import { createOwnedCrudHandlers } from "./create-owned-crud.js";

const validateReferences = async (expense, userId) => {
    const [month, category] = await Promise.all([
        getOwnedRecord({
            tableName: process.env.MONTH_TABLE_NAME,
            entityType: MONTH_ENTITY,
            id: expense.monthId,
            userId
        }),
        getOwnedRecord({
            tableName: process.env.CATEGORY_TABLE_NAME,
            entityType: CATEGORY_ENTITY,
            id: expense.categoryId,
            userId
        })
    ]);

    if (!month) return "A valid monthId belonging to you is required.";
    if (!category) return "A valid categoryId belonging to you is required.";
    return null;
};

const handlers = createOwnedCrudHandlers({
    tableName: process.env.EXPENSE_TABLE_NAME,
    entityType: EXPENSE_ENTITY,
    entityName: "Expense",
    collectionName: "expenses",
    editableFields: EXPENSE_EDITABLE_FIELDS,
    normalize: normalizeExpense,
    validate: validateExpense,
    uniqueMatch: ({ name }) => ({ name }),
    duplicateError: "You already have an expense with this name.",
    validateReferences,
    buildCreateInput: (body, event) => ({
        ...body,
        monthId: getPathParameter(event, "monthId")
    })
});

export const handleCreateExpense = handlers.create;
export const handleListExpenses = handlers.list;
export const handleGetExpense = handlers.get;
export const handleUpdateExpense = handlers.update;
export const handleDeleteExpense = handlers.remove;
