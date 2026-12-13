import express from "express";
import { searchFood,getAllRecipes,getRecipeById,addRecipe,addFoodItemsToRecipe,createRecipeWithAi,updateRecipe,deleteRecipe,deleteFoodItemFromRecipe} from "../controllers/recipes.controllers.js";
import {validateBodyMiddleware} from "../middlewares/validateBody.middleware.js";
import {createAiRecipeSchema, createRecipeSchema, updateRecipeSchema, addFoodItemsSchema} from "../validators/recipes.validators.js";
import { authorizeRoles } from "../middlewares/authorizeRoles.middleware.js";
import { aiLimiter, searchLimiter } from "../middlewares/rateLimiter.middleware.js";


const router = express.Router({ mergeParams: true });
router.get("/searchFood",authorizeRoles(["client"]), searchLimiter, searchFood);
router.get("/",authorizeRoles(["client"]),getAllRecipes);
router.post("/",authorizeRoles(["client"]), validateBodyMiddleware(createRecipeSchema),addRecipe);
router.post("/createWithAi", authorizeRoles(["client"]), validateBodyMiddleware(createAiRecipeSchema), aiLimiter, createRecipeWithAi);
router.patch("/:id", authorizeRoles(["client"]), validateBodyMiddleware(updateRecipeSchema), updateRecipe);
router.delete("/:id", authorizeRoles(["client"]), deleteRecipe);
router.delete("/:recipeId/foods/:foodItemId", authorizeRoles(["client"]), deleteFoodItemFromRecipe);


router.get("/:id",getRecipeById);
router.post("/:id/foods",authorizeRoles(["client"]),validateBodyMiddleware(addFoodItemsSchema),addFoodItemsToRecipe);
export default router;
