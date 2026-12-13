import mongoose, {Schema} from "mongoose";
// esto de aca hay que ver, la api que usemos nos devuelve los valores de los alimentos, despues hay que "mapear" en base a este modelo
const foodSchema= new Schema({
    name: {type: String, required:true},
    quantity: {type: Number, required:true},
    calories: {type: Number, required:true},
    protein: {type: Number, required:true},
    carbs: {type: Number, required:true},
    fat: {type: Number, required:true},
}) 

export default mongoose.model("Food",foodSchema);