import { searchFoodService } from "../services/usda.services.js";
import {getAllRecipesService,getRecipeByIdService,addRecipeService,addFoodItemToRecipeService,addFoodItemsToRecipeService,addAiRecipeService,updateRecipeService, deleteRecipeService,deleteFoodItemFromRecipeService} from "../services/recipes.services.js"


export const searchFood = async (req, res, next) => {
    try {
        const { query } = req.query;
        const queryResults = await searchFoodService(query);
        res.status(200).json(queryResults);
    } catch (error) {
        next(error);
    }
}


export const getAllRecipes = async (req, res, next) => {
    try {
        const result = await getAllRecipesService(req.user.id, req.query);
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
}

export const getRecipeById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const recipe = await getRecipeByIdService(id, req.user.id);
        res.status(200).json({ recipe });
    } catch (error) {
        next(error);
    }

}

export const addRecipe = async (req, res, next) => {
    try {
        const recipeData = {
            ...req.validatedBody,
            client: req.user.id
        };
        const newRecipe = await addRecipeService(recipeData);
        res.status(201).json({ message: "Creada con exito", recipe: newRecipe });
    } catch (error) {
        next(error);
    }
}

export const addFoodItemToRecipe = async (req, res, next) => {
    try {
        const { id } = req.params;
        const food = req.validatedBody;
        await addFoodItemToRecipeService(id, food, req.user.id);
        res.status(200).json({ message: "Alimento agregado con exito" });
    } catch (error) {
        next(error);
    }
}

export const addFoodItemsToRecipe = async (req, res, next) => {
    try {
        const { id } = req.params;
        const foods = req.validatedBody;
        const updatedRecipe = await addFoodItemsToRecipeService(id, foods, req.user.id);
        res.status(200).json({ message: "Alimentos agregados con éxito", recipe: updatedRecipe });
    } catch (error) {
        next(error);
    }
}

export const createRecipeWithAi = async (req, res, next) => {
    try {
        const clientId = req.user.id;
        const { categoryId } = req.validatedBody;
        const { objective } = req.validatedBody;
        const createdRecipe = await addAiRecipeService(clientId, categoryId, objective);
        res.status(201).json({ message: "Receta generada exitosamente", recipe: createdRecipe })
    } catch (error) {
        next(error);
    }
}

export const updateRecipe = async (req, res, next) => {
    try {
        const { id } = req.params;
        const updatedRecipe = await updateRecipeService(id, req.validatedBody, req.user.id);
        res.status(200).json({ message: "Receta actualizada con éxito", recipe: updatedRecipe });
    } catch (error) {
        next(error);
    }
}

export const deleteRecipe = async (req, res, next) => {
    try {
        const { id } = req.params;
        const deletedRecipe = await deleteRecipeService(id, req.user.id);
        res.status(200).json({ message: "Receta eliminada con éxito", recipe: deletedRecipe });
    } catch (error) {
        next(error);
    }
}


export const deleteFoodItemFromRecipe = async (req, res, next) => {
    try {
        const { recipeId, foodItemId } = req.params;
        const updatedRecipe = await deleteFoodItemFromRecipeService(recipeId, foodItemId, req.user.id);
        res.status(200).json({ message: "Alimento eliminado con éxito", recipe: updatedRecipe });
    } catch (error) {
        next(error);
    }
}
