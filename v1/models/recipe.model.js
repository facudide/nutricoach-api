import mongoose, {Schema} from "mongoose";


const foodItemSchema= new Schema({
    fdcId: {type:Number},   
    name:{type:String, required:true},
    quantity: {type:Number,required: true},
    calories: {type: Number, required:true},
    protein:{type:Number,required:true},
    carbs:{type:Number,required:true},
    fat:{type:Number,required:true},
});    



const recipeSchema= new Schema({
    client:{type: mongoose.Schema.Types.ObjectId,ref:"User",required:true},
    category: {type: mongoose.Schema.Types.ObjectId, ref:"Category", required:true},
    name: {type: String, required:true},
    foods:[foodItemSchema], //esto lo sacamos de la api externa 
    totalMacros:{
        calories:{type:Number,required:true},
        protein:{type:Number,required:true},
        carbs:{type:Number,required:true},
        fat:{type:Number,required:true}
    },
    origin: {type: String, required:true, enum:["ai","manual"], default:"manual"} 

});

export default mongoose.model("Recipe",recipeSchema);