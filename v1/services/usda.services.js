import axios from "axios"
import { extractMacros } from "../utils/macros.utils.js";


export const searchFoodService = async (query) => {
    if (typeof query !== "string" || !query.trim()) {
        const error = new Error("Debe indicar el alimento a buscar");
        error.status = 400;
        throw error;
    }

    let response;
    try {
        response = await axios.get("https://api.nal.usda.gov/fdc/v1/foods/search",
            {
                params: {
                    query,
                    dataType: "Foundation,SR Legacy",
                    api_key: process.env.USDA_API_KEY
                },
                timeout: 10000,
            });
    } catch (error) {
        const usdaError = new Error("El servicio de búsqueda de alimentos no está disponible en este momento, intentá más tarde");
        usdaError.status = 503;
        throw usdaError;
    }
    //aca cuando llega la respuesta, que es largiiisima la mapeamos a un objeto que tiene la info que precisamos nosotros,
    return response.data.foods.map((food) => ({                           //el id de la comida, el nombre y los macros (usando un util)
        fdcId: food.fdcId,                                                //devolviendo asi un array con objetos chiquitos
        name: food.description,
        macrosPer100g: extractMacros(food.foodNutrients),
    }));

}


