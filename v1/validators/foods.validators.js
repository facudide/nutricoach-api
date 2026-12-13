import Joi from "joi";

export const createFoodSchema = Joi.object({
    name: Joi.string().min(2).max(50).required().messages({
        'string.min': 'El nombre del alimento debe tener al menos {#limit} caracteres.',
        'string.max': 'El nombre del alimento no puede tener más de {#limit} caracteres.',
        'any.required': 'El nombre del alimento es obligatorio.'
    }),
    quantity: Joi.number().min(0).required().messages({
        'number.base': 'La cantidad debe ser un número.',
        'number.min': 'La cantidad no puede ser negativa.',
        'any.required': 'La cantidad es obligatoria.'
    }),
    calories: Joi.number().min(0).required().messages({
        'number.base': 'Las calorías deben ser un número.',
        'number.min': 'Las calorías no pueden ser negativas.',
        'any.required': 'Las calorías son obligatorias.'
    }),
    protein: Joi.number().min(0).required().messages({
        'number.base': 'Las proteínas deben ser un número.',
        'number.min': 'Las proteínas no pueden ser negativas.',
        'any.required': 'Las proteínas son obligatorias.'
    }),
    carbs: Joi.number().min(0).required().messages({
        'number.base': 'Los carbohidratos deben ser un número.',
        'number.min': 'Los carbohidratos no pueden ser negativos.',
        'any.required': 'Los carbohidratos son obligatorios.'
    }),
    fat: Joi.number().min(0).required().messages({
        'number.base': 'Las grasas deben ser un número.',
        'number.min': 'Las grasas no pueden ser negativas.',
        'any.required': 'Las grasas son obligatorias.'
    })
});

export const updateFoodSchema = createFoodSchema.fork(
    ['name', 'quantity', 'calories', 'protein', 'carbs', 'fat'],
    (schema) => schema.optional()
).min(1).messages({
    'object.min': 'Debe enviar al menos un campo para actualizar.'
});