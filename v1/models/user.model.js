import mongoose, { Schema } from "mongoose";
// falta price aca? ver como discriminar eso.
const userSchema = new Schema({
    name: { type: String, required: true },
    surname: { type: String, required: true },
    age: { type: Number, required: function () { return !this.googleId; } }, // los usuarios de Google la completan después del primer login
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    username: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: function () { return !this.googleId; }, select: false }, // los de Google no tienen password
    googleId: { type: String, unique: true, sparse: true },
    role: { type: String, enum: ["trainer", "client", "admin"], default: "client" },
    price: { type: Number,min: 0,required: function () {return this.role === "trainer";}},
    plan: { type: String, enum: ["plus", "premium"], default: "plus" },
    trainer: {type: mongoose.Schema.Types.ObjectId, ref: "User"},
    imageURL: { type: String, default: "https://res.cloudinary.com/bddd5csk/image/upload/v1790371050/establecimiento-circulos-usuarios_78370-4704.avif" },
}, //{ timestamps: true }
);

export default mongoose.model("User", userSchema);