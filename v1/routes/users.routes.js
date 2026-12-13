import express from "express";  
import {getAllTrainers,getMyClients, changePlan,hireTrainer, updateProfilePicture, changeTrainerPricing, createUser, getMe, completeProfile} from "../controllers/users.controllers.js"
const router= express.Router({mergeParams:true})
import { authorizeRoles } from "../middlewares/authorizeRoles.middleware.js";
import {validateBodyMiddleware} from "../middlewares/validateBody.middleware.js"
import { createUserSchema, hireTrainerSchema, changePricingSchema, completeProfileSchema } from "../validators/users.validators.js";

//todas protegidas // faltan validators // 

router.get("/me", getMe); //sin authorizeRoles: cualquier rol logueado puede pedir sus propios datos.
router.get("/trainers",getAllTrainers);  //para que el cliente vea el listado de entrenadores.
router.get("/myClients",authorizeRoles(["trainer"]),getMyClients); //manejar que solo pueda el entrenador(para ver sus clientes).  
router.patch("/completeProfile",authorizeRoles(["client"]),validateBodyMiddleware(completeProfileSchema),completeProfile); // clientes que entraron con Google y todavía no cargaron la edad
router.patch("/plan",authorizeRoles(["client"]), changePlan); // pa q cambie de plan el cliente  
router.patch("/hireTrainer",authorizeRoles(["client"]),validateBodyMiddleware(hireTrainerSchema),hireTrainer);
router.patch("/profilePicture", authorizeRoles(["trainer"]), updateProfilePicture);

router.post("/createUser", authorizeRoles(["admin"]), validateBodyMiddleware(createUserSchema), createUser)
router.patch("/changePricing",authorizeRoles(["trainer"]),validateBodyMiddleware(changePricingSchema),changeTrainerPricing);




export default router;

