import express from "express";  
import { register,login,googleLogin } from "../controllers/auth.controllers.js";
import { authLimiter } from "../middlewares/rateLimiter.middleware.js";
import { validateBodyMiddleware } from "../middlewares/validateBody.middleware.js";
import { registerSchema, loginSchema, googleLoginSchema } from "../validators/users.validators.js";
const router= express.Router({mergeParams:true})


router.post("/register", authLimiter, validateBodyMiddleware(registerSchema), register);
router.post("/login", authLimiter, validateBodyMiddleware(loginSchema), login);
router.post("/google", authLimiter, validateBodyMiddleware(googleLoginSchema), googleLogin);

export default router;


