import mongoose, { Schema } from "mongoose";


const exerciseSchema = new Schema({
    name:{type:String , required: true},
    muscleGroup:{type: String,required:true , enum:["arms","chest","shoulders","back","core","upper legs","lower legs"] }, // me parecio mas facil manejarlo como un enum 
    imageUrl:{type:String}, //para el upload de imagenes - ¡¿E?! - subida de imagenes.                                                              // aunque si se complica el tema de la categoria de alimento
    imageUrl: { type: String },
    imagePublicId: { type: String },                                                                                                                  // podemos manejar esto como categoria. 
})

export default mongoose.model("Exercise",exerciseSchema);
