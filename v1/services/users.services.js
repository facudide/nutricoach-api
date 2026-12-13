import { isValidObjectId } from "mongoose";
import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";

const googleClient = new OAuth2Client();

export const addUserService = async (userData) => {
    if (!userData) {
        const error = new Error("No se puede mandar información vacía");
        error.status = 400;
        throw error;
    }
    const usernameExists = await User.findOne({ username: userData.username });
    if (usernameExists) {
        const error = new Error("El nombre de usuario ya existe");
        error.status = 409;
        throw error;
    }
    const emailExists = await User.findOne({ email: userData.email });
    if (emailExists) {
        const error = new Error("El email ya está registrado");
        error.status = 409;
        throw error;
    }
    const hashedPassword = bcrypt.hashSync(userData.password, Number(process.env.SALTING_ROUNDS));

    const newUser = new User({
        ...userData,
        password: hashedPassword
    });
    await newUser.save();
    return newUser;
};

export const userExistsService = async (username) => {
    const user = await User.findOne({ username });
    return user !== null;
}

export const findUserService = async (username) => {
    if (!username) {
        const error = new Error("username vacio");
        error.status = 400;
        throw error;
    }
    const user = await User.findOne({ username }).select("+password");
    return user;
}

export const getAllTrainersService = async (search = {}) => {
    let { limit = 10, page = 1, ...critery } = search;
    limit = Math.min(Number(limit), 50);
    page = Number(page);
    if (!Number.isInteger(limit) || limit < 1 || !Number.isInteger(page) || page < 1) {
        const error = new Error("page y limit deben ser números enteros mayores a 0");
        error.status = 400;
        throw error;
    }
    let skip = (page - 1) * limit;

    const filter = { ...critery, role: "trainer" };

    const trainers = await User.find(filter)
        .select("name surname age price imageURL")
        .skip(skip)
        .limit(limit);
    const totalTrainers = await User.countDocuments(filter);
    const totalPages = Math.ceil(totalTrainers / limit);

    return {
        trainers,
        totalPages,
        currentPage: page
    };
}

export const getMyClientsService = async (trainerId, search = {}) => {
    if (!trainerId || !isValidObjectId(trainerId)) {
        const error = new Error("No se pudo identificar al entrenador");
        error.status = 401;
        throw error;
    }

    let { limit = 10, page = 1, ...critery } = search;
    limit = Math.min(Number(limit), 50);
    page = Number(page);
    if (!Number.isInteger(limit) || limit < 1 || !Number.isInteger(page) || page < 1) {
        const error = new Error("page y limit deben ser números enteros mayores a 0");
        error.status = 400;
        throw error;
    }
    let skip = (page - 1) * limit;

    const filter = { ...critery, trainer: trainerId, role: "client" };

    const clients = await User.find(filter)
        .select("name surname age email plan imageURL")
        .skip(skip)
        .limit(limit);
    const totalClients = await User.countDocuments(filter);
    const totalPages = Math.ceil(totalClients / limit);

    return {
        clients,
        totalPages,
        currentPage: Number(page)
    };
}

// devuelve el usuario logueado, lo usa el front para reconstruir la sesion despues de un F5
export const getMeService = async (userId) => {
    if (!userId || !isValidObjectId(userId)) {
        const error = new Error("No se pudo identificar al usuario");
        error.status = 401;
        throw error;
    }
    // populamos el trainer para que el cliente pueda mostrar los datos de su entrenador
    const user = await User.findById(userId).populate("trainer", "name surname imageURL price");
    if (!user) {
        const error = new Error("Usuario no encontrado");
        error.status = 404;
        throw error;
    }
    return user;
}




export const changePlanService = async (clientId) => {
    const client = await User.findById(clientId);
    if (!client) {
        const error = new Error("Usuario no encontrado");
        error.status = 404;
        throw error;
    }
    if (client.plan != "plus") {
        const error = new Error("Solo se puede cambiar de plan siendo plus");
        error.status = 409;
        throw error;
    }
    client.plan = "premium";
    await client.save();
    return client;
}

export const hireTrainerService = async (clientId, trainerId) => {
    const client = await User.findById(clientId);
    if (!client) {
        const error = new Error("Usuario no encontrado :(");
        error.status = 404;
        throw error;
    }
    if (client.trainer) {
        const error = new Error("Ya cuentas con un entrenador!");
        error.status = 409;
        throw error;
    }
    const trainer = await User.findById(trainerId);
    if (!trainer) {
        const error = new Error("Entrenador no encontrado");
        error.status = 404;
        throw error;
    }
    if (trainer.role !== "trainer") {
        const error = new Error("El usuario indicado no es un entrenador");
        error.status = 400;
        throw error;
    }
    client.trainer = trainerId;
    await client.save();
    return client;
}

// explota , tratar de solucionar
export const changeTrainerPricingService = async (trainerId, newPrice) => {
    if (!isValidObjectId(trainerId)) {
        const error = new Error("id invalido");
        error.status = 400;
        throw error;
    }
    const user = await User.findById(trainerId);
    if (!user) {
        const error = new Error("Usuario no encontrado");
        error.status = 404;
        throw error;
    }
    user.price = newPrice;
    await user.save();
    return user;
}

export const updateProfileImageService = async (userId, imageURL) => {
    const user = await User.findByIdAndUpdate(userId, { imageURL }, { returnDocument: 'after' });
    if (!user) {
        const error = new Error("Usuario no encontrado");
        error.status = 404;
        throw error;
    }
    return user;
}





// genera un username a partir del mail (parte antes del @) y le agrega un número si ya existe
const generateUsername = async (email) => {
    let base = email.split("@")[0].replace(/[^a-zA-Z0-9._-]/g, "").slice(0, 24);
    if (base.length < 3) {
        base = "user" + base;
    }
    let username = base;
    let counter = 1;
    while (await User.findOne({ username })) {
        username = base + counter;
        counter++;
    }
    return username;
}

export const googleLoginService = async (credential) => {
    if (!process.env.GOOGLE_CLIENT_ID) {
        const error = new Error("El login con Google no está configurado");
        error.status = 500;
        throw error;
    }
    let payload;
    try {
        // verifica firma, vencimiento y que el token sea para NUESTRA app (audience)
        const ticket = await googleClient.verifyIdToken({ idToken: credential, audience: process.env.GOOGLE_CLIENT_ID });
        payload = ticket.getPayload();
    } catch (err) {
        const error = new Error("Token de Google inválido");
        error.status = 401;
        throw error;
    }
    if (!payload || !payload.email || !payload.email_verified) {
        const error = new Error("La cuenta de Google no tiene el email verificado");
        error.status = 401;
        throw error;
    }

    const email = payload.email.toLowerCase();
    let user = await User.findOne({ email });
    if (user) {
        if (user.googleId && user.googleId !== payload.sub) {
            const error = new Error("Este email está vinculado a otra cuenta de Google");
            error.status = 409;
            throw error;
        }
        if (!user.googleId) {
            // el usuario ya existía con usuario/contraseña: le vinculamos Google
            user.googleId = payload.sub;
            await user.save();
        }
        return user;
    }

    user = new User({
        name: payload.given_name || payload.name || "Usuario",
        surname: payload.family_name || "-",
        email,
        username: await generateUsername(email),
        googleId: payload.sub,
        role: "client",
    });
    await user.save();
    return user;
}

export const completeProfileService = async (userId, age) => {
    const user = await User.findById(userId);
    if (!user) {
        const error = new Error("Usuario no encontrado");
        error.status = 404;
        throw error;
    }
    if (user.age !== undefined && user.age !== null) {
        const error = new Error("El perfil ya está completo");
        error.status = 409;
        throw error;
    }
    user.age = age;
    await user.save();
    return user;
}
