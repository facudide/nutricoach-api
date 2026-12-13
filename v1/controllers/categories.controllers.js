import {
  getAllCategoriesService,
  addCategoryService,
  updateCategoryService,
  deleteCategoryService,
} from "../services/categories.services.js";

export const getAllCategories = async (req, res, next) => {
  try {
    const categories = await getAllCategoriesService();
    res.status(200).json({ categories });
  } catch (error) {
    next(error);
  }
};

export const addCategory = async (req, res, next) => {
  try {
    const categoryData = req.validatedBody;
    const newCategory = await addCategoryService(categoryData);
    res.status(201).json({ message: "Categoria creada exitosamente", category: newCategory });
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const categoryData = req.validatedBody;
    const updatedCategory = await updateCategoryService(id,categoryData);
    res.status(200).json({ message: "Categoria actualizada correctamente" , updatedCategory });
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deletedCategory = await deleteCategoryService(id);
    res.status(200).json({ message: "Categoria eliminada correctamente" });
  } catch (error) {
    next(error);
  }
};
