import "dotenv/config";
import mongoose from "mongoose";
import Doctor from "./models/doctor.model.js";

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Doctor.deleteMany({});
  await Doctor.insertMany([
    { name: "Dr. Asha Patel", specialization: "Cardiology", consultationFee: 500, isAvailable: true },
    { name: "Dr. Rohan Shah", specialization: "Dermatology", consultationFee: 400, isAvailable: true },
    { name: "Dr. Meera Desai", specialization: "Pediatrics", consultationFee: 350, isAvailable: false }
  ]);
  console.log("Seeded 3 doctors");
  await mongoose.disconnect();
}
seed();
