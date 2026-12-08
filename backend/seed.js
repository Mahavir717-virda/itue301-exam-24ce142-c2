import "dotenv/config";
import mongoose from "mongoose";
import Doctor from "./models/doctor.model.js";
import User from "./models/user.model.js";
import bcrypt from "bcryptjs";

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Doctor.deleteMany({});
  await Doctor.insertMany([
    { name: "Dr. Asha Patel", specialization: "Cardiology", consultationFee: 500, isAvailable: true },
    { name: "Dr. Rohan Shah", specialization: "Dermatology", consultationFee: 400, isAvailable: true },
    { name: "Dr. Meera Desai", specialization: "Pediatrics", consultationFee: 350, isAvailable: false }
  ]);

  const doctorPassword = await bcrypt.hash("doctor123", 10);
  await User.findOneAndUpdate(
    { email: "doctor@medislot.com" },
    {
      name: "Dr. Asha Patel",
      email: "doctor@medislot.com",
      password: doctorPassword,
      phone: "9876543210",
      role: "doctor"
    },
    { upsert: true, returnDocument: "after", runValidators: true }
  );

  console.log("Seeded 3 doctors");
  console.log("Doctor login: doctor@medislot.com / doctor123");
  await mongoose.disconnect();
}

seed();
