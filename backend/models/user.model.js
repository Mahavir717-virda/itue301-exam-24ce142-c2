import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: [true, "Name is required"] },
  email: { type: String, required: [true, "Email is required"], unique: true, lowercase: true, trim: true },
  password: { type: String, required: [true, "Password is required"], select: false },
  phone: { type: String, required: [true, "Phone is required"], match: [/^\d{10}$/, "Phone must be 10 digits"] },
  role: { type: String, enum: ["patient", "doctor", "admin"], default: "patient" }
}, { timestamps: true });

export default mongoose.model("User", userSchema);