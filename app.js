import "dotenv/config";
import express from "express";
import cors from "cors"; 
import connectDB from "./v1/config/db.js";
import notFoundMiddleware from "./v1/middlewares/notFound.middleware.js";
import errorMiddleware from "./v1/middlewares/error.middleware.js";
import v1 from "./v1/v1.routes.js";
import { generalLimiter } from "./v1/middlewares/rateLimiter.middleware.js";


const app = express();
app.set("trust proxy", 1);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(generalLimiter);
app.get("/prueba", (req, res) => { res.json({ message: "funca" });});

// Espera la conexion antes de atender; si falla, responde rapido con el error real en el log
app.use(async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.error("Error al conectar a la base de datos:", error);
        res.status(503).json({ mensaje: "No se pudo conectar a la base de datos" });
    }
});

app.use("/v1", v1);






app.use(notFoundMiddleware);
app.use(errorMiddleware);
export default app; 