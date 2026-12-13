import Joi from 'joi';

export const createUserSchema = Joi.object({
    name: Joi.string().min(3).max(25).required().messages({
        'string.min': 'El nombre debe tener al menos {#limit} caracteres.',
        'string.max': 'El nombre no puede tener más de {#limit} caracteres.',
        'any.required': 'El nombre es obligatorio.'
    }),
    surname: Joi.string().min(3).max(25).required().messages({
        'string.min': 'El apellido debe tener al menos {#limit} caracteres.',
        'string.max': 'El apellido no puede tener más de {#limit} caracteres.',
        'any.required': 'El apellido es obligatorio.'
    }),
    username: Joi.string().min(3).max(20).required().messages({
        'string.min': 'El nombre de usuario debe tener al menos {#limit} caracteres.',
        'string.max': 'El nombre de usuario no puede tener más de {#limit} caracteres.',
        'any.required': 'El nombre de usuario es obligatorio.'
    }),
    age: Joi.number().integer().min(0).max(120).required().messages({
        'number.base': 'La edad debe ser un número.',
        'number.integer': 'La edad debe ser un número entero.',
        'number.min': 'La edad no puede ser negativa.',
        'number.max': 'La edad no puede ser mayor a {#limit}.',
        'any.required': 'La edad es obligatoria.'
    }),
    email: Joi.string().email().required().messages({
        'string.email': 'El correo electrónico debe ser válido.',
        'any.required': 'El correo electrónico es obligatorio.'
    }),
    password: Joi.string().min(6).pattern(/^(?=.*[a-zA-Z])(?=.*\d)/).max(30).required().messages({
        'string.base': 'La contraseña debe ser un texto.',
        'string.min': 'La contraseña debe tener al menos {#limit} caracteres.',
        'string.max': 'La contraseña no puede tener más de {#limit} caracteres.',
        'string.pattern.base': 'La contraseña debe contener al menos una letra y un número.',
        'string.empty': 'La contraseña es obligatoria.',
        'any.required': 'La contraseña es obligatoria.'
    }),
    repeatPassword: Joi.string().valid(Joi.ref('password')).messages({
        'any.only': 'Las contraseñas no coinciden'
    }),
    role: Joi.string().valid('trainer', 'client', 'admin').required().messages({
        'any.only': 'El rol debe ser uno de los siguientes: {#valids}.',
        'any.required': 'El rol es obligatorio.'
    }),
    plan: Joi.string().valid('plus', 'premium').messages({
        'any.only': 'El plan debe ser uno de los siguientes: {#valids}.'
    }),
    acceptTerms: Joi.boolean().valid(true).messages({
        'any.only': 'Debe aceptar los términos y condiciones'
    }),
    price: Joi.number().min(0).when('role', {
        is: 'trainer',
        then: Joi.required(),
        otherwise: Joi.forbidden()
    }).messages({
        'any.required': 'El precio es obligatorio para entrenadores.',
        'any.unknown': 'Solo los entrenadores tienen precio.'
    })
});

// Registro público: siempre crea un cliente, por eso no se piden role/plan/price
export const registerSchema = Joi.object({
    name: Joi.string().trim().min(1).max(50).required().messages({
        'string.empty': 'El nombre es obligatorio.',
        'any.required': 'El nombre es obligatorio.'
    }),
    surname: Joi.string().trim().min(1).max(50).required().messages({
        'string.empty': 'El apellido es obligatorio.',
        'any.required': 'El apellido es obligatorio.'
    }),
    username: Joi.string().trim().min(3).max(30).required().messages({
        'string.empty': 'El nombre de usuario es obligatorio.',
        'string.min': 'El nombre de usuario debe tener al menos {#limit} caracteres.',
        'string.max': 'El nombre de usuario no puede tener más de {#limit} caracteres.',
        'any.required': 'El nombre de usuario es obligatorio.'
    }),
    age: Joi.number().integer().min(0).max(120).required().messages({
        'number.base': 'La edad debe ser un número.',
        'any.required': 'La edad es obligatoria.'
    }),
    email: Joi.string().email().required().messages({
        'string.email': 'El correo electrónico debe ser válido.',
        'string.empty': 'El correo electrónico es obligatorio.',
        'any.required': 'El correo electrónico es obligatorio.'
    }),
        password: Joi.string().min(6).pattern(/^(?=.*[a-zA-Z])(?=.*\d)/).max(30).required().messages({
        'string.base': 'La contraseña debe ser un texto.',
        'string.min': 'La contraseña debe tener al menos {#limit} caracteres.',
        'string.max': 'La contraseña no puede tener más de {#limit} caracteres.',
        'string.pattern.base': 'La contraseña debe contener al menos una letra y un número.',
        'string.empty': 'La contraseña es obligatoria.',
        'any.required': 'La contraseña es obligatoria.'
    })
});

export const loginSchema = Joi.object({
    username: Joi.string().required().messages({
        'string.base': 'El nombre de usuario debe ser un texto.',
        'string.empty': 'El nombre de usuario es obligatorio.',
        'any.required': 'El nombre de usuario es obligatorio.'
    }),
    password: Joi.string().required().messages({
        'string.base': 'La contraseña debe ser un texto.',
        'string.empty': 'La contraseña es obligatoria.',
        'any.required': 'La contraseña es obligatoria.'
    })
});

export const updateUserSchema = createUserSchema.fork(
    ['name', 'surname', 'username', 'age', 'email'],
    (schema) => schema.optional()
).fork(
    ['password', 'repeatPassword', 'acceptTerms', 'role', 'plan'],
    (schema) => schema.forbidden()
).min(1).messages({
    'object.min': 'Debe enviar al menos un campo para actualizar.'
});

export const changePricingSchema = Joi.object({
    newPrice: Joi.number().min(0).required().messages({
        'number.base': 'El precio debe ser un número.',
        'number.min': 'El precio no puede ser negativo.',
        'any.required': 'El precio es obligatorio.'
    })
});

export const hireTrainerSchema = Joi.object({
    trainerId: Joi.string().hex().length(24).required()
});

export const googleLoginSchema = Joi.object({
    credential: Joi.string().required().messages({
        'string.base': 'El token de Google debe ser un texto.',
        'string.empty': 'El token de Google es obligatorio.',
        'any.required': 'El token de Google es obligatorio.'
    })
});

export const completeProfileSchema = Joi.object({
    age: Joi.number().integer().min(0).max(120).required().messages({
        'number.base': 'La edad debe ser un número.',
        'number.integer': 'La edad debe ser un número entero.',
        'number.min': 'La edad no puede ser negativa.',
        'number.max': 'La edad no puede ser mayor a {#limit}.',
        'any.required': 'La edad es obligatoria.'
    })
});
