import rateLimit from "express-rate-limit";

const skip = () => process.env.DISABLE_RATE_LIMIT === "true"; //para deshabilitar momentaneamente el rate limiting

export const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    skip,
    message: { message: "Demasiadas solicitudes, intentá más tarde" },
});

export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    skip,
    message: { message: "Demasiados intentos, esperá 15 minutos" },
});

export const aiLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 5,
    skip,
    message: { message: "Llegaste al límite de recetas con IA por hora" },
});

// nuevo
export const searchLimiter = rateLimit({
    windowMs: 60 * 1000,   // 1 minuto
    max: 30,
    skip,
    message: { message: "Demasiadas búsquedas, esperá un momento" },
});

export const uploadLimiter = rateLimit({
    windowMs: 10 * 60 * 1000, // 10 minutos
    max: 15,
    skip,
    message: { message: "Demasiadas subidas de imágenes, esperá un momento" },
});
