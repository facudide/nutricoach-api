import Joi from "joi";

const foodItemSchema = Joi.object({
    fdcId: Joi.number().required(),
    name: Joi.string().required(),
    quantity: Joi.number().min(0).required(),
    calories: Joi.number().min(0).required(),
    protein: Joi.number().min(0).required(),
    carbs: Joi.number().min(0).required(),
    fat: Joi.number().min(0).required()
});

// client y totalMacros son opcionales: el controller pisa client con el id del token
// y el service recalcula totalMacros con los alimentos, asi que el front no tiene por que mandarlos.
// no se borran las keys porque updateRecipeSchema las usa en el fork (Joi tira error si no existen).
export const createRecipeSchema = Joi.object({
    client: Joi.string().hex().length(24).optional().messages({
        'string.hex': 'El cliente debe ser un ID válido.',
        'string.length': 'El cliente debe ser un ID válido.'
    }),
    name: Joi.string().min(3).max(50).required().messages({
        'string.min': 'El nombre de la receta debe tener al menos {#limit} caracteres.',
        'string.max': 'El nombre de la receta no puede tener más de {#limit} caracteres.',
        'any.required': 'El nombre de la receta es obligatorio.'
    }),
    category: Joi.string().hex().length(24).required().messages({
        'string.hex': 'La categoría debe ser un ID válido.',
        'string.length': 'La categoría debe ser un ID válido.',
        'any.required': 'La categoría es obligatoria.'
    }),
    foods: Joi.array().items(foodItemSchema),

    totalMacros: Joi.object({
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
        }),
    }).optional()
});

export const createAiRecipeSchema = Joi.object({
    categoryId: Joi.string().hex().length(24).required().messages({
        'string.hex': 'La categoría debe ser un ID válido.',
        'string.length': 'La categoría debe ser un ID válido.',
        'any.required': 'La categoría es obligatoria.'
    }),
    objective: Joi.string().trim().min(3).max(300).required().messages({
        'string.min': 'El objetivo debe tener al menos {#limit} caracteres.',
        'string.max': 'El objetivo no puede tener más de {#limit} caracteres.',
        'string.empty': 'El objetivo no puede estar vacío.',
        'any.required': 'El objetivo es obligatorio.'
    })
});

export const updateRecipeSchema = createRecipeSchema.fork(
    ['name', 'category', 'foods', 'totalMacros'],
    (schema) => schema.optional()
).fork(
    ['client'],
    (schema) => schema.forbidden()
).min(1).messages({
    'object.min': 'Debe enviar al menos un campo para actualizar.'
});

export const aiRecipeResponseSchema = Joi.object({
    name: Joi.string().trim().required(),
    foods: Joi.array().items(
        foodItemSchema.fork(['fdcId'], (schema) => schema.optional())
    ).min(1).required()
});

export const addFoodItemsSchema = Joi.array().items(foodItemSchema).min(1).required().messages({
    'array.min': 'Debe enviar al menos un alimento.'
});