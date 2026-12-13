import express from "express";  
import {addRoutine,addExerciseToRoutine,addExercisesToRoutine,getAllRoutines,getRoutineById,deleteRoutine} from "../controllers/routines.controllers.js"
const router= express.Router({mergeParams:true})
import { authorizeRoles } from "../middlewares/authorizeRoles.middleware.js";
import { validateBodyMiddleware } from "../middlewares/validateBody.middleware.js";
import { createRoutineSchema, addExerciseToRoutineSchema, addExercisesToRoutineSchema } from "../validators/routines.validators.js";


//para que el cliente y trainer(?) vea el listado de rutinas. 
router.get("/", getAllRoutines);
router.get("/:id", getRoutineById);

//crud de rutinas?
//solo para el entrenador. 
router.post("/",authorizeRoles(["trainer"]), validateBodyMiddleware(createRoutineSchema),addRoutine);
router.post("/:id/exercise", authorizeRoles(["trainer"]), validateBodyMiddleware(addExerciseToRoutineSchema), addExerciseToRoutine);
router.post("/:id/addSet", authorizeRoles(["trainer"]), validateBodyMiddleware(addExercisesToRoutineSchema), addExercisesToRoutine);
router.delete("/:id",authorizeRoles(["trainer"]), deleteRoutine);   
//capaz que un patch para sacar solo un ejercicio?? 

export default router;