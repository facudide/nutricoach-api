import {
    getExercisesService, createExerciseService,
    getExerciseService, updateExerciseService,
    deleteExerciseService
} from "../services/exercises.services.js";



export const getExercises = async (req, res, next) => {
    try {
        const exercises = await getExercisesService(req.query);
        res.status(200).json({ data: exercises });
    } catch (error) {
        next(error);
    }
};

export const createExercise = async (req, res, next) => {
    try {
        const exercise = req.validatedBody;
        const exerciseToSave = await createExerciseService(req, exercise);
        res.status(201).json({ message: "Creado con exito", data: exerciseToSave });
    } catch (error) {
        next(error);
    }
};

export const getExercise = async (req, res, next) => {
    try {
        const { id } = req.params;
        const exercise = await getExerciseService(id);
        res.status(200).json({ data: exercise });
    } catch (error) {
        next(error);
    }
};

export const updateExercise = async (req, res, next) => {
    try {
        const { id } = req.params;
        const exercise = req.validatedBody;
        const updatedExercise = await updateExerciseService(id, req, exercise);
        res.status(200).json({ message: "Actualizado con exito", data: updatedExercise });
    } catch (error) {
        next(error);
    }
};

export const deleteExercise = async (req, res, next) => {
    try {
        const { id } = req.params;
        const deletedExercise = await deleteExerciseService(id);
        res.status(200).json({ message: "Eliminado con exito", data: deletedExercise });
        // await deleteExerciseService(id);
        // res.status(204).send();
    } catch (error) {
        next(error);
    }
};