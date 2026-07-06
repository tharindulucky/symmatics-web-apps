export const EXPENSE_ENTITY = "EXPENSE";
export const EXPENSE_EDITABLE_FIELDS = ["name", "amount", "monthId", "categoryId", "status"];

const EXPENSE_STATUSES = ["pending", "completed"];

export const normalizeExpense = (input) => ({
    name: typeof input.name === "string" ? input.name.trim() : "",
    amount: Number(input.amount),
    monthId: typeof input.monthId === "string" ? input.monthId.trim() : "",
    categoryId: typeof input.categoryId === "string" ? input.categoryId.trim() : "",
    status: typeof input.status === "string" && input.status.trim()
        ? input.status.trim().toLocaleLowerCase("en-US")
        : "pending"
});

export const validateExpense = (expense) => {
    if (!expense.name) return "Expense name is required.";
    if (!Number.isFinite(expense.amount) || expense.amount <= 0) {
        return "Expense amount must be a number greater than zero.";
    }
    if (!expense.monthId) return "Expense monthId is required.";
    if (!expense.categoryId) return "Expense categoryId is required.";
    if (!EXPENSE_STATUSES.includes(expense.status)) {
        return "Expense status must be either pending or completed.";
    }
    return null;
};
