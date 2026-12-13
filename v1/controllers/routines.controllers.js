import { addRoutineService, getAllRoutinesService, getRoutineByIdService, deleteRoutineService, addExerciseToRoutineService, addExercisesToRoutineService } from "../services/routines.services.js"

//implementar try catchs

export const addRoutine = async (req, res, next) => {
    try {
        const routineData = {
            ...req.validatedBody, trainer: req.user.id
        }

        const newRoutine = await addRoutineService(routineData);
        res.status(201).json({ message: "Creada con exito", routine: newRoutine });
    } catch (error) {
        next(error);
    }
}

//solo agregar un ejercicio
export const addExerciseToRoutine = async (req, res, next) => {
    try {
        const { id } = req.params;
        const exercise = req.validatedBody;
        const updatedRoutine = await addExerciseToRoutineService(id, exercise, req.user.id);
        res.status(200).json({ message: "Ejercicio agregado con exito", routine: updatedRoutine });
    } catch (error) {
        next(error);
    }
}

//agregar varios
export const addExercisesToRoutine = async (req, res, next) => {
    try {
        const { id } = req.params;
        const exercises = req.validatedBody;
        const updatedRoutine = await addExercisesToRoutineService(id, exercises, req.user.id);
        res.status(200).json({ message: "Ejercicios agregados con exito", routine: updatedRoutine });
    } catch (error) {
        next(error);
    }
}


export const getAllRoutines = async (req, res, next) => {
    try {
        const routines = await getAllRoutinesService(req.user.id, req.user.role, req.query);
        res.status(200).json(routines);
    } catch (error) {
        next(error);
    }
}

export const getRoutineById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const routine = await getRoutineByIdService(id, req.user.id);
        res.status(200).json({ routine });
    } catch (error) {
        next(error);
    }
}

export const deleteRoutine = async (req, res, next) => {
    try {
        const { id } = req.params;
        const deletedRoutine = await deleteRoutineService(id, req.user.id);
        res.status(200).json({ message: "Rutina eliminada correctamente", rutina: deletedRoutine });
    } catch (error) {
        next(error);
    }
}


