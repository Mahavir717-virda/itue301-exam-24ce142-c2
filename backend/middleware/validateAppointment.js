import mongoose from "mongoose";

const slots = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30"];

export default function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body;
  
  if (!mongoose.isValidObjectId(doctorId)) return res.status(400).json({ success: false, message: "Invalid doctor id" });

  if (!date || Number.isNaN(new Date(date).getTime())) return res.status(400).json({ success: false, message: "Date is invalid" });

  const today = new Date(); 
  today.setHours(0, 0, 0, 0);

  const selected = new Date(date); 
  selected.setHours(0, 0, 0, 0);
  if (selected < today) return res.status(400).json({ success: false, message: "Date cannot be in the past" });


  if (!slots.includes(timeSlot)) return res.status(400).json({ success: false, message: "Invalid time slot" });

  if (!["in-person", "video"].includes(visitType)) return res.status(400).json({ success: false, message: "Invalid visit type" });
  next();
}
