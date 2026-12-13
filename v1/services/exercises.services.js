// getExercisesService, createExerciseService, 
//     getExerciseService, updateExerciseService, 
//     deleteExerciseService

import { isValidObjectId } from "mongoose";
import Exercise from "../models/exercise.model.js";
import cloudinary from "../config/cloudinary.js";
import { uploadBufferToCloudinary } from "../utils/cloudinary.util.js";
import Routine from "../models/routine.model.js";

export const getExercisesService = async (search = {}) => {
    let { limit = 10, page = 1, ...critery } = search;
    limit = Math.min(Number(limit), 50);
    page = Number(page);
    if (!Number.isInteger(limit) || limit < 1 || !Number.isInteger(page) || page < 1) {
        const error = new Error("page y limit deben ser números enteros mayores a 0");
        error.status = 400;
        throw error;
    }
    let skip = (page - 1) * limit;
    const exercises = await Exercise.find(critery).skip(skip).limit(limit);
    const totalExercises = await Exercise.countDocuments(critery);
    const totalPages = Math.ceil(totalExercises / limit);
    return {
        exercises,
        totalPages,
        currentPage: Number(page)
    };
}

export const getExerciseService = async (id) => {
    if (!isValidObjectId(id) || !id) {
        const errorId = new Error("El id del ejercicio no es valido");
        errorId.status = 400;
        throw errorId;
    }
    const exercise = await Exercise.findById(id);
    if (!exercise) {
        const errorNotFound = new Error("Ejercicio no encontrado");
        errorNotFound.status = 404;
        throw errorNotFound;
    }
    return exercise;
}

const uploadExerciseImage = async (file) => {
    if (!file) return {};
    const result = await uploadBufferToCloudinary(cloudinary, file.buffer, {
        resource_type: "image",
        folder: "exercises",
    });
    return { imageUrl: result.secure_url, imagePublicId: result.public_id };
};

export const createExerciseService = async (req, exerciseData) => {
    const imageData = await uploadExerciseImage(req.file);

    try {
        const newExercise = new Exercise({ ...exerciseData, ...imageData });
        await newExercise.save();
        return newExercise;
    } catch (error) {
        // si falla el guardado, borramos la imagen para que no quede huérfana
        if (imageData.imagePublicId) {
            await cloudinary.uploader.destroy(imageData.imagePublicId).catch(() => { });
        }
        throw error;
    }
}

export const updateExerciseService = async (id, req, exerciseData) => {
    // getExerciseService valida el id y tira 400 o 404
    const current = await getExerciseService(id);

    if (Object.keys(exerciseData).length === 0 && !req.file) {
        const error = new Error("Debe enviar al menos un campo o una imagen para actualizar");
        error.status = 400;
        throw error;
    }

    const imageData = await uploadExerciseImage(req.file);

    let updatedExercise;
    try {
        updatedExercise = await Exercise.findByIdAndUpdate(
            id,
            { ...exerciseData, ...imageData },
            { returnDocument: 'after' }
        );
    } catch (error) {
        if (imageData.imagePublicId) {
            await cloudinary.uploader.destroy(imageData.imagePublicId).catch(() => { });
        }
        throw error;
    }

    // si se reemplazó la imagen, borramos la vieja
    if (req.file && current.imagePublicId) {
        await cloudinary.uploader.destroy(current.imagePublicId).catch(() => { });
    }

    return updatedExercise;
}

export const deleteExerciseService = async (id) => {
    if (!isValidObjectId(id)) {
        const errorId = new Error("El id del ejercicio no es valido");
        errorId.status = 400;
        throw errorId;
    }
    const inUse = await Routine.exists({ "exercises.exercise": id });
    if (inUse) {
        const error = new Error("El ejercicio se encuentra en una o mas rutinas, no se puede borrar");
        error.status = 409;
        throw error;
    }
    const deletedExercise = await Exercise.findByIdAndDelete(id);
    if (!deletedExercise) {
        const errorNotFound = new Error("Ejercicio no encontrado");
        errorNotFound.status = 404;
        throw errorNotFound;
    }
    return deletedExercise;
}