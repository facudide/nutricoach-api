import express from "express";  
import { register,login } from "../controllers/auth.controllers.js";
import { authLimiter } from "../middlewares/rateLimiter.middleware.js";
import { validateBodyMiddleware } from "../middlewares/validateBody.middleware.js";
import { registerSchema, loginSchema } from "../validators/users.validators.js";
const router= express.Router({mergeParams:true})


router.post("/register", authLimiter, validateBodyMiddleware(registerSchema), register);
router.post("/login", authLimiter, validateBodyMiddleware(loginSchema), login);

export default router;


