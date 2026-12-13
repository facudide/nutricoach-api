import Joi from "joi";

// tiene que estar arriba de createRoutineSchema porque lo usa (una const no se puede usar antes de declararla)
const exerciseItem = Joi.object({
    exercise: Joi.string().hex().length(24).required().messages({
        'string.hex': 'El ejercicio debe ser un ID válido.',
        'string.length': 'El ejercicio debe ser un ID válido.',
        'any.required': 'El ejercicio es obligatorio.'
    }),
    sets: Joi.number().integer().min(1).required().messages({
        'number.base': 'Los sets deben ser un número.',
        'number.min': 'Los sets deben ser al menos {#limit}.',
        'any.required': 'Los sets son obligatorios.'
    }),
    reps: Joi.number().integer().min(1).required().messages({
        'number.base': 'Las reps deben ser un número.',
        'number.min': 'Las reps deben ser al menos {#limit}.',
        'any.required': 'Las reps son obligatorias.'
    })
});

export const createRoutineSchema = Joi.object({
    name: Joi.string().min(3).max(50).required().messages({
        'string.min': 'El nombre de la rutina debe tener al menos {#limit} caracteres.',
        'string.max': 'El nombre de la rutina no puede tener más de {#limit} caracteres.',
        'any.required': 'El nombre de la rutina es obligatorio.'
    }),
    
    musclegroup: Joi.string().valid(
        'arms', 'chest', 'shoulders', 'back', 'core', 'upper legs', 'lower legs'
    ).required().messages({
        'any.only': 'El grupo muscular debe ser uno de los siguientes: {#valids}.',
        'any.required': 'El grupo muscular es obligatorio.'
    }),
    
    // mismo formato que guarda el modelo: { exercise, sets, reps } (antes eran strings y mongoose no los podia castear)
    exercises: Joi.array().items(exerciseItem),
    client: Joi.string().hex().length(24).required().messages({
        'string.hex': 'El cliente debe ser un ID válido.',
        'string.length': 'El cliente debe ser un ID válido.',
        'any.required': 'El cliente es obligatorio.'
    })
});

export const updateRoutineSchema = createRoutineSchema.fork(
    ['name', 'musclegroup', 'exercises'],
    (schema) => schema.optional()
).fork(
    ['client'], 
    (schema) => schema.forbidden()
).min(1).messages({
    'object.min': 'Debe enviar al menos un campo para actualizar.'
});

export const addExerciseToRoutineSchema = exerciseItem.required();

export const addExercisesToRoutineSchema = Joi.array().items(exerciseItem).min(1).required().messages({
    'array.base': 'Debe enviar una lista de ejercicios.',
    'array.min': 'Debe enviar al menos un ejercicio.'
});
