import { GoogleGenerativeAI } from "@google/generative-ai";
import { aiRecipeResponseSchema } from "../validators/recipes.validators.js";
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export const generateRecipeWithAiService = async (objective) => {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `Sos un nutricionista. Generá una receta saludable basada en este objetivo: "${objective}".
Respondé ÚNICAMENTE con un JSON válido, sin texto adicional ni markdown, con esta forma exacta:
{
  "name": "nombre de la receta",
  "foods": [
    { "name": "alimento", "quantity": 100, "calories": 0, "protein": 0, "carbs": 0, "fat": 0 }
  ]
}
Las cantidades están en gramos y los macros ya corresponden a esa cantidad (no por 100g).`;

    const result = await model.generateContent(prompt);
    const rawText = result.response.text();
    const cleanText = rawText.replace(/```json|```/g, "").trim();

    let parsed;
    try {
        parsed = JSON.parse(cleanText);
    } catch (error) {
        
        const parseError = new Error("La IA devolvió un formato inesperado");
        parseError.status = 502;
        throw parseError;
    }

    const { error: validationError, value } = aiRecipeResponseSchema.validate(parsed, { stripUnknown: true });
    if (validationError) {
        const formatError = new Error("La IA devolvió una receta incompleta");
        formatError.status = 502;
        throw formatError;
    }

    return value;
};