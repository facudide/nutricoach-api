import express from "express";  
import {getExercises, getExercise, createExercise, updateExercise, deleteExercise} from "../controllers/exercises.controllers.js";
import {validateBodyMiddleware} from "../middlewares/validateBody.middleware.js";
import {createExerciseSchema, updateExerciseSchema} from "../validators/exercises.validators.js";
import { authorizeRoles } from "../middlewares/authorizeRoles.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import {uploadLimiter} from "../middlewares/rateLimiter.middleware.js"

const router= express.Router({mergeParams:true});

router.get("/", getExercises);
router.get("/:id", getExercise);
router.post("/", authorizeRoles(["admin"]), uploadLimiter, upload.single("image"), validateBodyMiddleware(createExerciseSchema), createExercise);
router.patch("/:id", authorizeRoles(["admin"]), uploadLimiter, upload.single("image"), validateBodyMiddleware(updateExerciseSchema), updateExercise);
router.delete("/:id",authorizeRoles(["admin"]), deleteExercise);


export default router;
