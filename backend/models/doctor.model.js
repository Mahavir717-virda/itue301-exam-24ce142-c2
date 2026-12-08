import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema({
  name: { type: String, required: [true, "Doctor name is required"] },
  specialization: { type: String, required: [true, "Specialization is required"] },
  consultationFee: { type: Number, required: [true, "Consultation fee is required"], min: 100, max: 5000 },
  isAvailable: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model("Doctor", doctorSchema);
