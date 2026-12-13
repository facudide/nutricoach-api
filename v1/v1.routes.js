import express from "express";
import authRouter from "./routes/auth.routes.js"
import { authenticateToken } from "./middlewares/authorization.middleware.js";
import userRouter from "./routes/users.routes.js"
import categoriesRouter from "./routes/categories.routes.js"
import routinesRouter from "./routes/routines.routes.js"
import exercisesRouter from "./routes/exercises.routes.js"
import recipesRoutes from "./routes/recipes.routes.js"
const router= express.Router({mergeParams:true})

router.use("/auth",authRouter);


router.use(authenticateToken);
router.use("/users",userRouter);
router.use("/categories",categoriesRouter);
router.use("/routines",routinesRouter);
router.use("/exercises",exercisesRouter);
router.use("/recipes",recipesRoutes)

export default router;