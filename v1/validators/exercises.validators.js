import Joi from "joi";

export const createExerciseSchema = Joi.object({
    name: Joi.string().min(3).max(50).required().messages({
        'string.min': 'El nombre del ejercicio debe tener al menos {#limit} caracteres.',
        'string.max': 'El nombre del ejercicio no puede tener más de {#limit} caracteres.',
        'any.required': 'El nombre del ejercicio es obligatorio.'
    }),
    muscleGroup: Joi.string().valid(
        'arms', 'chest', 'shoulders', 'back', 'core', 'upper legs', 'lower legs'
    ).required().messages({
        'any.only': 'El grupo muscular debe ser uno de los siguientes: {#valids}.',
        'any.required': 'El grupo muscular es obligatorio.'
    }),
        imageUrl: Joi.string().uri().optional()
});

export const updateExerciseSchema = createExerciseSchema.fork(
    ['name', 'muscleGroup'],
    (schema) => schema.optional()
);