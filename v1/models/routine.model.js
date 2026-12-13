import mongoose, {Schema} from "mongoose";

// cada rutina tiene varios ejercicios adentro, que varian en repes y sets, por eso
//hay q hacer un schema que contemple , el ejercicio (referencia), y los datos q queremos guardar 
//(sets y repes en este caso).
const assignedExerciseSchema = new Schema({
    exercise: { type: mongoose.Schema.Types.ObjectId, ref: "Exercise", required: true },
    sets: { type: Number, required: true },
    reps: { type: Number, required: true },
});


const routineSchema = new mongoose.Schema({
    
    name: {type: String, required:true},
    musclegroup: {type: String, enum:["arms","chest","shoulders","back","core","upper legs","lower legs"]},
    exercises: {type: [assignedExerciseSchema],default:[]} ,//aca guardamos el array de cada "item ejercicio", que tiene al ejercicio con sus datos, y sus repes y series                                                           
    trainer: {type: mongoose.Schema.Types.ObjectId, ref:"User", required:true, index:true},
    client: {type: mongoose.Schema.Types.ObjectId, ref:"User", required:true, index:true},
})

export default mongoose.model("Routine",routineSchema);