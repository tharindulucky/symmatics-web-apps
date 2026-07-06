import { createOwnedCrudHandlers } from "./create-owned-crud.js";
import { getOwnedRecord, listOwnedRecords } from "../database/entity-store.js";
import { CATEGORY_ENTITY } from "../entities/category.js";
import { EXPENSE_ENTITY } from "../entities/expense.js";
import { INCOME_ENTITY } from "../entities/income.js";
import {
    MONTH_EDITABLE_FIELDS,
    MONTH_ENTITY,
    normalizeMonth,
    validateMonth
} from "../entities/month.js";
import { getPathParameter } from "../http/request.js";
import { jsonResponse } from "../http/response.js";

const handlers = createOwnedCrudHandlers({
    tableName: process.env.MONTH_TABLE_NAME,
    entityType: MONTH_ENTITY,
    entityName: "Month",
    collectionName: "months",
    editableFields: MONTH_EDITABLE_FIELDS,
    normalize: normalizeMonth,
    validate: validateMonth,
    uniqueMatch: ({ month, year }) => ({ month, year }),
    duplicateError: "You already have this month and year."
});

const toResponseRecord = (record) => {
    const { id, entityType: _entityType, deleted: _deleted, ...fields } = record;
    return { _id: id, ...fields };
};

export const handleCreateMonth = handlers.create;
export const handleListMonths = handlers.list;
export const handleUpdateMonth = handlers.update;
export const handleDeleteMonth = handlers.remove;

export const handleGetMonth = async (event, { claims }) => {
    const monthId = getPathParameter(event, "id");
    const month = await getOwnedRecord({
        tableName: process.env.MONTH_TABLE_NAME,
        entityType: MONTH_ENTITY,
        id: monthId,
        userId: claims.sub
    });

    if (!month) return jsonResponse(404, { error: "Month not found." });

    const [incomes, expenses] = await Promise.all([
        listOwnedRecords({
            tableName: process.env.INCOME_TABLE_NAME,
            entityType: INCOME_ENTITY,
            userId: claims.sub,
            matches: { monthId }
        }),
        listOwnedRecords({
            tableName: process.env.EXPENSE_TABLE_NAME,
            entityType: EXPENSE_ENTITY,
            userId: claims.sub,
            matches: { monthId }
        })
    ]);

    const expensesByCategoryId = expenses.reduce((groups, expense) => {
        const categoryExpenses = groups.get(expense.categoryId) || [];
        categoryExpenses.push(expense);
        groups.set(expense.categoryId, categoryExpenses);
        return groups;
    }, new Map());
    const expenseGroups = await Promise.all(
        [...expensesByCategoryId.entries()].map(async ([categoryId, categoryExpenses]) => {
            const category = await getOwnedRecord({
                tableName: process.env.CATEGORY_TABLE_NAME,
                entityType: CATEGORY_ENTITY,
                id: categoryId,
                userId: claims.sub
            });

            return {
                totalAmount: categoryExpenses.reduce((total, expense) => total + expense.amount, 0),
                expenses: categoryExpenses.map(toResponseRecord),
                categoryId,
                categoryName: category?.name || null
            };
        })
    );

    const totalIncome = incomes.reduce((total, income) => total + income.amount, 0);
    const totalExpenses = expenses.reduce((total, expense) => total + expense.amount, 0);
    const responseMonth = toResponseRecord(month);

    return jsonResponse(200, {
        message: "Success",
        body: {
            month: {
                ...responseMonth,
                year: String(responseMonth.year),
                totalIncome,
                totalExpenses,
                balance: totalIncome - totalExpenses,
                incomes: incomes.map(toResponseRecord),
                expenses: expenseGroups
            }
        }
    });
};
