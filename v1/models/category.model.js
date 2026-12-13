import mongoose, { Schema } from "mongoose";

// categoria, posiblemente de las recetas, el admin tiene un CRUD de esto. raro, pero el obliga lo pide
const categorySchema = new Schema({
  name: { type: String, required: true, unique: true },
});

export default mongoose.model("Category", categorySchema);
