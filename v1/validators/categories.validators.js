import Joi from "joi";

export const createCategorySchema = Joi.object({
    name: Joi.string().min(3).max(30).required().messages({
        'string.min': 'El nombre de la categoría debe tener al menos {#limit} caracteres.',
        'string.max': 'El nombre de la categoría no puede tener más de {#limit} caracteres.',
        'any.required': 'El nombre de la categoría es obligatorio.'
    })
});

export const updateCategorySchema = createCategorySchema.fork(
    ['name'],
    (schema) => schema.optional()
).min(1).messages({
    'object.min': 'Debe enviar al menos un campo para actualizar.'
});