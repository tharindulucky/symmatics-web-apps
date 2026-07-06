import {
    handleCreateCategory,
    handleDeleteCategory,
    handleGetCategory,
    handleListCategories,
    handleUpdateCategory
} from "./handlers/category.js";
import {
    handleCreateExpense,
    handleDeleteExpense,
    handleGetExpense,
    handleListExpenses,
    handleUpdateExpense
} from "./handlers/expense.js";
import {
    handleCreateIncome,
    handleDeleteIncome,
    handleGetIncome,
    handleListIncomes,
    handleUpdateIncome
} from "./handlers/income.js";
import {
    handleCreateMonth,
    handleDeleteMonth,
    handleGetMonth,
    handleListMonths,
    handleUpdateMonth
} from "./handlers/month.js";
import { createApiHandler } from "./http/create-api-handler.js";

const routes = {
    "POST /audits/api/v1/categories": handleCreateCategory,
    "GET /audits/api/v1/categories": handleListCategories,
    "GET /audits/api/v1/categories/{id}": handleGetCategory,
    "PATCH /audits/api/v1/categories/{id}": handleUpdateCategory,
    "DELETE /audits/api/v1/categories/{id}": handleDeleteCategory,
    "POST /audits/api/v1/months": handleCreateMonth,
    "GET /audits/api/v1/months": handleListMonths,
    "GET /audits/api/v1/months/{id}": handleGetMonth,
    "PATCH /audits/api/v1/months/{id}": handleUpdateMonth,
    "DELETE /audits/api/v1/months/{id}": handleDeleteMonth,
    "POST /audits/api/v1/months/{monthId}/add-income": handleCreateIncome,
    "GET /audits/api/v1/incomes": handleListIncomes,
    "GET /audits/api/v1/incomes/{id}": handleGetIncome,
    "PATCH /audits/api/v1/incomes/{id}": handleUpdateIncome,
    "DELETE /audits/api/v1/incomes/{id}": handleDeleteIncome,
    "POST /audits/api/v1/months/{monthId}/add-expense": handleCreateExpense,
    "GET /audits/api/v1/expenses": handleListExpenses,
    "GET /audits/api/v1/expenses/{id}": handleGetExpense,
    "PATCH /audits/api/v1/expenses/{id}": handleUpdateExpense,
    "DELETE /audits/api/v1/expenses/{id}": handleDeleteExpense
};

export const handler = createApiHandler(routes, "audit");
