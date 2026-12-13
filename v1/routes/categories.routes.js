import express from "express";  
import {getAllCategories,addCategory,updateCategory,deleteCategory} from "../controllers/categories.controllers.js"
import { authorizeRoles } from "../middlewares/authorizeRoles.middleware.js";
import { validateBodyMiddleware } from "../middlewares/validateBody.middleware.js";
import { createCategorySchema, updateCategorySchema } from "../validators/categories.validators.js";
const router= express.Router({mergeParams:true})

router.get("/",authorizeRoles(["trainer","admin","client"]),getAllCategories);
router.post("/",authorizeRoles(["admin"]),validateBodyMiddleware(createCategorySchema),addCategory); 
router.patch("/:id",authorizeRoles(["admin"]),validateBodyMiddleware(updateCategorySchema),updateCategory)
router.delete("/:id",authorizeRoles(["admin"]),deleteCategory);  

export default router;