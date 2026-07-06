export const INCOME_ENTITY = "INCOME";
export const INCOME_EDITABLE_FIELDS = ["name", "amount", "monthId"];

export const normalizeIncome = (input) => ({
    name: typeof input.name === "string" ? input.name.trim() : "",
    amount: Number(input.amount),
    monthId: typeof input.monthId === "string" ? input.monthId.trim() : ""
});

export const validateIncome = (income) => {
    if (!income.name) return "Income name is required.";
    if (!Number.isFinite(income.amount) || income.amount <= 0) {
        return "Income amount must be a number greater than zero.";
    }
    if (!income.monthId) return "Income monthId is required.";
    return null;
};
