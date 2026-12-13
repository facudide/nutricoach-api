import Routine from "../models/routine.model.js";
import User from "../models/user.model.js";
import Exercise from "../models/exercise.model.js";
import { isValidObjectId } from "mongoose";

export const addRoutineService = async (routineData) => {
    const client = await User.findById(routineData.client);
    if (!client) {
        const error = new Error("No se encontro al cliente");
        error.status = 404;
        throw error;
    }

    if (client.role !== "client") {
        const error = new Error("El cliente indicado no es valido");
        error.status = 400;
        throw error;
    }

    if (client.trainer?.toString() !== routineData.trainer) {
        const error = new Error("El cliente indicado no es uno de tus clientes");
        error.status = 403;
        throw error;
    }

    // si mandan ejercicios al crear, chequeamos todos antes de guardar nada
    if (routineData.exercises && routineData.exercises.length > 0) {
        const seenIds = []; // para detectar el mismo ejercicio repetido en el array
        for (const item of routineData.exercises) {
            const exercise = await Exercise.findById(item.exercise);
            if (!exercise) {
                const error = new Error("Ejercicio no encontrado");
                error.status = 404;
                throw error;
            }
            if (seenIds.includes(item.exercise.toString())) {
                const error = new Error("El ejercicio ya está en la rutina");
                error.status = 409;
                throw error;
            }
            seenIds.push(item.exercise.toString());
        }
    }

    const newRoutine = new Routine(routineData);
    await newRoutine.save();
    return newRoutine;
}


export const getAllRoutinesService = async (userId, role, search = {}) => {
    if (!userId || !isValidObjectId(userId)) {
        const error = new Error("Id de usuario no valido");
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

    let filter;
    if (role === "trainer") {
        filter = { ...critery, trainer: userId };
    } else {
        filter = { ...critery, client: userId };
    }

    const routines = await Routine.find(filter).skip(skip).limit(limit);
    const totalRoutines = await Routine.countDocuments(filter);
    const totalPages = Math.ceil(totalRoutines / limit);

    return {
        routines,
        totalPages,
        currentPage: page
    };
}


export const getRoutineByIdService = async (routineId, userId) => {

    if (!isValidObjectId(routineId)) {
        const error = new Error("ID de rutina inválido");
        error.status = 400;
        throw error;
    }

    const routine = await Routine.findById(routineId)
        .populate("trainer", "name surname")
        .populate("client", "name surname")
        .populate("exercises.exercise");

    if (!routine) {
        const error = new Error("Rutina no encontrada");
        error.status = 404;
        throw error;
    }

    const trainerId = routine.trainer?._id?.toString();
    const clientId = routine.client?._id?.toString();
    const currentUserId = userId.toString();

    if (trainerId !== currentUserId && clientId !== currentUserId) {
        const error = new Error("No tenés permiso para ver esta rutina");
        error.status = 403;
        throw error;
    }

    return routine;
};

export const deleteRoutineService = async (routineId, userId) => {
    if (!isValidObjectId(routineId)) {
        const error = new Error("ID de rutina inválido");
        error.status = 400;
        throw error;
    }
    const routine = await Routine.findById(routineId);
    if (!routine) {
        const error = new Error("Rutina no encontrada");
        error.status = 404;
        throw error;
    }
    if (routine.trainer.toString() !== userId) {
        const error = new Error("No tenés permiso para eliminar esta rutina");
        error.status = 403;
        throw error;
    }
    await routine.deleteOne();
    return routine;
}
// agregar uno solo
export const addExerciseToRoutineService = async (routineId, exerciseData, userId) => {
    if (!isValidObjectId(routineId)) {
        const error = new Error("ID de rutina inválido");
        error.status = 400;
        throw error;
    }
    const routine = await Routine.findById(routineId)
    if (!routine) {
        const error = new Error("Rutina no encontrada");
        error.status = 404;
        throw error;
    }
    if (routine.trainer.toString() !== userId) {
        const error = new Error("No tenés permiso para modificar esta rutina");
        error.status = 403;
        throw error;
    }
    const exercise = await Exercise.findById(exerciseData.exercise);
    if (!exercise) {
        const error = new Error("Ejercicio no encontrado");
        error.status = 404;
        throw error;
    }
    // no dejamos agregar el mismo ejercicio dos veces a la misma rutina
    const exists = routine.exercises.some((item) => item.exercise.toString() === exerciseData.exercise.toString());
    if (exists) {
        const error = new Error("El ejercicio ya está en la rutina");
        error.status = 409;
        throw error;
    }

    routine.exercises.push(exerciseData);
    await routine.save();
    return routine;
}

//agregar varios de una
//antes guardaba de a uno, y si fallaba el tercero los dos primeros ya habian quedado guardados.
//ahora primero validamos TODO el array y recien al final guardamos una sola vez.
export const addExercisesToRoutineService = async (routineId, exercisesData, userId) => {
    if (!isValidObjectId(routineId)) {
        const error = new Error("ID de rutina inválido");
        error.status = 400;
        throw error;
    }
    const routine = await Routine.findById(routineId)
    if (!routine) {
        const error = new Error("Rutina no encontrada");
        error.status = 404;
        throw error;
    }
    if (routine.trainer.toString() !== userId) {
        const error = new Error("No tenés permiso para modificar esta rutina");
        error.status = 403;
        throw error;
    }

    // arrancamos con los ids que ya tiene la rutina y vamos sumando los nuevos,
    // asi detectamos repetidos contra la rutina y tambien dentro del mismo array
    const routineExerciseIds = routine.exercises.map((item) => item.exercise.toString());
    for (const exerciseData of exercisesData) {
        const exercise = await Exercise.findById(exerciseData.exercise);
        if (!exercise) {
            const error = new Error("Ejercicio no encontrado");
            error.status = 404;
            throw error;
        }
        if (routineExerciseIds.includes(exerciseData.exercise.toString())) {
            const error = new Error("El ejercicio ya está en la rutina");
            error.status = 409;
            throw error;
        }
        routineExerciseIds.push(exerciseData.exercise.toString());
    }

    // si llegamos aca estan todos bien, los agregamos y guardamos una sola vez
    for (const exerciseData of exercisesData) {
        routine.exercises.push(exerciseData);
    }
    await routine.save();
    return routine;
}

//falta testear esto!
export const routineContainsExerciseService = async (routineId, exerciseId, userId) => {
    if (!isValidObjectId(routineId)) {
        const error = new Error("id de rutina invalida");
        error.status = 400;
        throw error;
    }
    if (!isValidObjectId(exerciseId)) {
        const error = new Error("id de ejercicio invalido");
        error.status = 400;
        throw error;   // antes faltaban el status y el throw
    }

    const routine = await Routine.findById(routineId);

    if (!routine) {
        const error = new Error("Rutina no encontrada");
        error.status = 404;
        throw error;
    }
    if (routine.trainer.toString() !== userId && routine.client.toString() !== userId) {
        const error = new Error("No tenés permiso para ver esta rutina");
        error.status = 403;
        throw error;
    }
    //hecho por el copilot ver si claude lo puede hacer mejor
    const exerciseIdStr = exerciseId.toString();

    return routine.exercises.some((item) => {
        const idDelEjercicio = item.exercise.toString();
        return idDelEjercicio === exerciseIdStr;
    });
}





