import { getAllTrainersService, getMyClientsService, changePlanService, hireTrainerService, changeTrainerPricingService, updateProfileImageService,addUserService, getMeService, completeProfileService } from "../services/users.services.js"
import { formatUser } from "../utils/user.utils.js";
import { runMulterSingle } from "../utils/multer.util.js";
import { uploadBufferToCloudinary } from "../utils/cloudinary.util.js";
import { upload } from "../middlewares/multer.middleware.js";
import cloudinary from "../config/cloudinary.js";



export const createUser = async (req, res, next) => {
   try {
      const userData = req.body;
      const newUser = await addUserService(userData);
      res.status(201).json({ message: "Usuario creado exitosamente" });
   } catch (error) {
      next(error);
   }
}


export const getAllTrainers = async (req, res, next) => {
   try {
      const result = await getAllTrainersService(req.query);
      res.status(200).json(result);
   } catch (error) {
      next(error);
   }
}

export const getMyClients = async (req, res, next) => {
   try {
      const clients = await getMyClientsService(req.user.id, req.query); 
      res.status(200).json(clients);                         
   } catch (error) {
      next(error);
   }
}

export const changePlan = async (req, res, next) => {
   try {
      const id = req.user.id;
      const updatedClient = await changePlanService(id);
      // devolvemos el usuario actualizado para que el front no tenga que pedirlo de nuevo
      res.status(200).json({ message: "Plan cambiado exitosamente!", user: formatUser(updatedClient) });
   } catch (error) {
      next(error);
   }
}

export const hireTrainer = async (req, res, next) => {
   try {
      const clientId = req.user.id;
      const { trainerId } = req.body;
      const updatedClient = await hireTrainerService(clientId, trainerId);

      res.status(200).json({ message: "Entrenador contratado con exito!", user: formatUser(updatedClient) });
   } catch (error) {
      next(error);
   }
}

export const getMe = async (req, res, next) => {
   try {
      const user = await getMeService(req.user.id);
      res.status(200).json({ user: formatUser(user) });
   } catch (error) {
      next(error);
   }
}

export const updateProfilePicture = async (req, res, next) => {
   try {
      await runMulterSingle(upload, "image", req, res);

      if (!req.file) {
         return res.status(400).json({ message: "No se subió ningún archivo" });
      }

      const result = await uploadBufferToCloudinary(cloudinary, req.file.buffer, {
         resource_type: "image",
         folder: "profiles",
      });

      const user = await updateProfileImageService(req.user.id, result.secure_url);

      res.status(200).json({ message: "Foto de perfil actualizada", url: user.imageURL });
   } catch (error) {
      next(error);
   }
}


export const changeTrainerPricing = async (req, res, next) => {
   try {
      const trainerId = req.user.id;
      const { newPrice } = req.validatedBody;
      const updatedTrainer = await changeTrainerPricingService(trainerId, newPrice);
      res.status(200).json({ message: "precio actualizado", trainer: updatedTrainer });
   } catch (error) {
      next(error);
   }


}

export const completeProfile = async (req, res, next) => {
   try {
      const { age } = req.validatedBody;
      const updatedUser = await completeProfileService(req.user.id, age);
      res.status(200).json({ message: "Perfil completado exitosamente", user: formatUser(updatedUser) });
   } catch (error) {
      next(error);
   }
}
