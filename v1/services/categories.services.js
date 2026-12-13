import Category from "../models/category.model.js"
import Recipe from "../models/recipe.model.js"
import { isValidObjectId } from "mongoose";

export const getAllCategoriesService = async () => {
    const categories = await Category.find();
    return categories;
}


export const addCategoryService = async (categoryData) => {
    const exists = await Category.findOne({ name: categoryData.name });
    if (exists) {
        const error = new Error("categoria ya existente");
        error.status = 409;
        throw error;
    }
    const newCategory = new Category(categoryData);
    await newCategory.save();
    return newCategory;
}

export const updateCategoryService = async (id, categoryData) => {
    if (!isValidObjectId(id)) {
        const error = new Error("ID invalido");
        error.status = 400;
        throw error;
    }

    const updatedCategory = await Category.findByIdAndUpdate(id, categoryData, { returnDocument: 'after' }); //ojo esto! capaz con returnDocument ande(?)
    if (!updatedCategory) {
        const error = new Error("Categoria no encontrada");
        error.status = 404;
        throw error;
    }
    return updatedCategory;
}

export const deleteCategoryService = async (id) => {
    if (!isValidObjectId(id)) {
        const error = new Error("ID de categoria invalido");
        error.status = 400;
        throw error;
    }

    const inUse = await Recipe.exists({ category: id });
    if (inUse) {
        const error = new Error("La categoria se encuentra en uso en una o mas recetas, no se puede borrar :(");
        error.status = 409;
        throw error;
    }

    const deletedCategory = await Category.findByIdAndDelete(id);
    if (!deletedCategory) {
        const error = new Error("No se encontro la categoria")
        error.status = 404;
        throw error;
    }
    return deletedCategory;
}

