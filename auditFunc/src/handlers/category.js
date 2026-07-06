import { createOwnedCrudHandlers } from "./create-owned-crud.js";
import {
    CATEGORY_EDITABLE_FIELDS,
    CATEGORY_ENTITY,
    normalizeCategory,
    validateCategory
} from "../entities/category.js";

const handlers = createOwnedCrudHandlers({
    tableName: process.env.CATEGORY_TABLE_NAME,
    entityType: CATEGORY_ENTITY,
    entityName: "Category",
    collectionName: "categories",
    editableFields: CATEGORY_EDITABLE_FIELDS,
    optionalFields: ["color"],
    normalize: normalizeCategory,
    validate: validateCategory,
    uniqueMatch: (category) => ({ key: category.key }),
    duplicateError: "You already have a category with this key.",
    softDelete: true
});

export const handleCreateCategory = handlers.create;
export const handleListCategories = handlers.list;
export const handleGetCategory = handlers.get;
export const handleUpdateCategory = handlers.update;
export const handleDeleteCategory = handlers.remove;
