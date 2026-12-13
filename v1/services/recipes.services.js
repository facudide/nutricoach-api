import Recipe from "../models/recipe.model.js"
import User from "../models/user.model.js"
import { isValidObjectId } from "mongoose"
import { calculateTotalMacros } from "../utils/macros.utils.js";
import { generateRecipeWithAiService } from "./ai.services.js";
import Category from "../models/category.model.js"



export const getAllRecipesService = async (clientId, search = {}) => {
    if (!clientId || !isValidObjectId(clientId)) {
        const error = new Error("Id de cliente no valido");
        error.status = 401;
        throw error;
    }

    let { limit = 10, page = 1, ...critery } = search;
    limit = Math.min(Number(limit), 50);
    page = Number(page);
    if (!Number.isInteger(limit) || limit < 1 || !Number.isInteger(page) || page < 1) {
        const error = new Error("page y limit deben ser números enteros mayores a 0");
        error.status = 400;
        throw error;
    }
    let skip = (page - 1) * limit;

    const filter = { ...critery, client: clientId };

    const recipes = await Recipe.find(filter).skip(skip).limit(limit);
    const totalRecipes = await Recipe.countDocuments(filter);
    const totalPages = Math.ceil(totalRecipes / limit);

    return {
        recipes,
        totalPages,
        currentPage: page
    };
}



export const getRecipeByIdService = async (recipeId, userId) => {
    if (!isValidObjectId(recipeId)) {
        const error = new Error("id de receta invalido");
        error.status = 400;
        throw error;
    }
    const recipe = await Recipe.findById(recipeId);
    if (!recipe) {
        const error = new Error("Receta no encontrada")
        error.status = 404;
        throw error;
    }
    if (recipe.client.toString() !== userId) {
        const error = new Error("No tenés permiso para ver esta receta");
        error.status = 403;
        throw error;
    }
    return recipe;
}

export const addRecipeService = async (recipeData) => {
    if (!recipeData) {
        const error = new Error("Receta vacia o nula");
        error.status = 400;
        throw error;
    }
    const category = await Category.findById(recipeData.category);
    if (!category) {
        const error = new Error("Categoría no encontrada");
        error.status = 404;
        throw error;
    }
    const client = await User.findById(recipeData.client);

    if (client.plan === "plus") {
        const recipeCount = await Recipe.countDocuments({
            client: recipeData.client,
            origin: "manual",
        });

        if (recipeCount >= 4) {
            const error = new Error("Alcanzaste el límite de 4 recetas para el plan plus. Mejorá tu plan para crear más.");
            error.status = 409;
            throw error;
        }
    }
    recipeData.totalMacros = calculateTotalMacros(recipeData.foods ?? []);
    const newRecipe = new Recipe(recipeData);
    await newRecipe.save();
    return newRecipe;
}

//no hace falta implementar esto en el controller, con solo el addFoodItemsService sirve, ya que lo usa a este metodo.
export const addFoodItemToRecipeService = async (recipeId, foodData, userId) => {
    if (!isValidObjectId(recipeId)) {
        const error = new Error("ID de receta inválido");
        error.status = 400;
        throw error;
    }
    const recipeToUpdate = await Recipe.findById(recipeId);
    if (!recipeToUpdate) {
        const error = new Error("Receta no encontrada");
        error.status = 404;
        throw error;
    }
    if (recipeToUpdate.client.toString() !== userId) {
        const error = new Error("No tenés permiso para modificar esta receta");
        error.status = 403;
        throw error;
    }
    recipeToUpdate.foods.push(foodData);
    //actualizar los macros totales de la receta
    recipeToUpdate.totalMacros = calculateTotalMacros(recipeToUpdate.foods);

    await recipeToUpdate.save();
    return recipeToUpdate;
};

//la misma logica que en ejercicios, pero con los datos de la api
export const addFoodItemsToRecipeService = async (recipeId, foodsData, userId) => {
    let recipe;
    for (const foodData of foodsData) {
        recipe = await addFoodItemToRecipeService(recipeId, foodData, userId);
    }
    return recipe;
}

export const deleteFoodItemFromRecipeService = async (recipeId, foodItemId, userId) => {
    if (!isValidObjectId(recipeId) || !isValidObjectId(foodItemId)) {
        const error = new Error("ID inválido");
        error.status = 400;
        throw error;
    }

    const recipe = await Recipe.findById(recipeId);
    if (!recipe) {
        const error = new Error("Receta no encontrada");
        error.status = 404;
        throw error;
    }
    const food = recipe.foods.id(foodItemId);
    if (!food) {
        const error = new Error("Alimento no encontrado");
        error.status = 404;
        throw error;
    }
    if (recipe.client.toString() !== userId) {
        const error = new Error("No tenés permiso para modificar esta receta");
        error.status = 403;
        throw error;
    }
    recipe.foods = recipe.foods.filter((food) => food._id.toString() !== foodItemId);
    recipe.totalMacros = calculateTotalMacros(recipe.foods);

    await recipe.save();
    return recipe;
}


export const addAiRecipeService = async (clientId, categoryId, objective) => {
    const category = await Category.findById(categoryId);
    if (!category) {
        const error = new Error("Categoría no encontrada");
        error.status = 404;
        throw error;
    }
    let aiResult;
    try {
        aiResult = await generateRecipeWithAiService(objective);
    } catch (error) {
        if (error.status === 502) throw error;
        console.error("Error ia", error);
        const fallbackError = new Error("El servicio de IA no está disponible en este momento, intentá más tarde");
        fallbackError.status = 503;
        throw fallbackError;
    }
    const newRecipe = new Recipe({
        client: clientId,
        category: categoryId,
        name: aiResult.name,
        origin: "ai",
        aiPrompt: objective,
        foods: aiResult.foods,
        totalMacros: calculateTotalMacros(aiResult.foods),
    });
    await newRecipe.save();
    return newRecipe;
};

export const updateRecipeService = async (id, recipeData, userId) => {
    if (!isValidObjectId(id)) {
        const error = new Error("ID de receta inválido");
        error.status = 400;
        throw error;
    }

    const recipe = await Recipe.findById(id);
    if (!recipe) {
        const error = new Error("Receta no encontrada");
        error.status = 404;
        throw error;
    }

    if (recipe.client.toString() !== userId) {
        const error = new Error("No tenés permiso para modificar esta receta");
        error.status = 403;
        throw error;
    }

    if (recipeData.category) {
        const category = await Category.findById(recipeData.category);
        if (!category) {
            const error = new Error("Categoría no encontrada");
            error.status = 404;
            throw error;
        }
    }
    if (recipeData.foods) {
        recipeData.totalMacros = calculateTotalMacros(recipeData.foods);
    } else {
        delete recipeData.totalMacros;
    }
    const updatedRecipe = await Recipe.findByIdAndUpdate(id, recipeData, { new: true });
    return updatedRecipe;
}

export const deleteRecipeService = async (id, userId) => {
    if (!isValidObjectId(id)) {
        const error = new Error("ID de receta inválido");
        error.status = 400;
        throw error;
    }
    const recipeToDelete = await Recipe.findById(id);
    if (!recipeToDelete) {
        const error = new Error("Receta no encontrada");
        error.status = 404;
        throw error;
    }

    if (recipeToDelete.client.toString() !== userId) {
        const error = new Error("No tenés permiso para eliminar esta receta");
        error.status = 403;
        throw error;
    }

    await recipeToDelete.deleteOne();


    return recipeToDelete;
}

