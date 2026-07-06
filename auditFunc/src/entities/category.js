import { slugify } from "../utils/text.js";

export const CATEGORY_ENTITY = "CATEGORY";
export const CATEGORY_EDITABLE_FIELDS = ["name", "type", "color"];

export const normalizeCategory = (input) => {
    const name = typeof input.name === "string" ? input.name.trim() : "";

    return {
        name,
        key: slugify(name),
        type: typeof input.type === "string" && input.type.trim()
            ? input.type.trim()
            : "user_defined",
        ...(typeof input.color === "string" && input.color.trim()
            ? { color: input.color.trim() }
            : {})
    };
};

export const validateCategory = (category) => {
    if (!category.name) return "Category name is required.";
    if (!category.key) return "Category name must contain at least one letter or number.";
    return null;
};
