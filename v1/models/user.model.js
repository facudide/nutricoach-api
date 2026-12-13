import mongoose, { Schema } from "mongoose";
// falta price aca? ver como discriminar eso.
const userSchema = new Schema({
    name: { type: String, required: true },
    surname: { type: String, required: true },
    age: { type: Number, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    username: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["trainer", "client", "admin"], default: "client" },
    price: { type: Number,min: 0,required: function () {return this.role === "trainer";}},
    plan: { type: String, enum: ["plus", "premium"], default: "plus" },
    trainer: {type: mongoose.Schema.Types.ObjectId, ref: "User"},
    imageURL: { type: String, default: "https://res.cloudinary.com/bddd5csk/image/upload/v1790371050/establecimiento-circulos-usuarios_78370-4704.avif" },
}, //{ timestamps: true }
);

export default mongoose.model("User", userSchema);