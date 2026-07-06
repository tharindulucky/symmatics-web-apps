export const MONTH_ENTITY = "MONTH";
export const MONTH_EDITABLE_FIELDS = ["month", "year"];

const MONTH_NAMES = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
];

const normalizeMonthName = (value) => {
    if (typeof value !== "string") return "";
    const input = value.trim().toLocaleLowerCase("en-US");
    return MONTH_NAMES.find((month) => month.toLocaleLowerCase("en-US") === input) || "";
};

export const normalizeMonth = (input) => ({
    month: normalizeMonthName(input.month),
    year: Number(input.year)
});

export const validateMonth = (month) => {
    if (!month.month) {
        return "Month must be a valid month name, such as January.";
    }
    if (!Number.isInteger(month.year) || month.year < 1900 || month.year > 9999) {
        return "Year must be an integer between 1900 and 9999.";
    }
    return null;
};
