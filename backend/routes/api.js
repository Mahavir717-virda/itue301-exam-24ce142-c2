import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import NodeCache from "node-cache";
import mongoose from "mongoose";
import User from "../models/user.model.js";
import Doctor from "../models/doctor.model.js";
import Appointment from "../models/appointment.model.js";
import authGuard from "../middleware/authGuard.js";
import authorize from "../middleware/authorize.js";
import validateAppointment from "../middleware/validateAppointment.js";
import appointmentEvents from "../events/appointmentEvents.js";

const router = express.Router();
const doctorCache = new NodeCache({ stdTTL: 60 });
const doctorKey = "doctors:all";

router.post("/auth/register", async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hash, phone, role: "patient" });

    res.status(201).json({ success: true, message: "Registration successful", user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    
  } catch (error) { next(error); }
});

router.post("/auth/login", async (req, res, next) => {
  try {
    const selectedRole = req.body.role;
    if (!["patient", "doctor"].includes(selectedRole)) {
      return res.status(400).json({ success: false, message: "Invalid login role" });
    }

    const user = await User.findOne({ email: req.body.email.toLowerCase() }).select("+password");
    if (!user || !(await bcrypt.compare(req.body.password, user.password))) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }
    if (user.role !== selectedRole) {
      return res.status(403).json({ success: false, message: `This account is not a ${selectedRole}` });
    }
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1h" });

    res.status(200).json({ success: true, token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (error) { next(error); }
});

router.get("/doctors", async (req, res, next) => {
  try {
    const cached = doctorCache.get(doctorKey);
    if (cached) {
      res.set("X-Cache", "HIT");
      return res.status(200).json({ success: true, doctors: cached });
    }
    const doctors = await Doctor.find();
    doctorCache.set(doctorKey, doctors);

    res.set("X-Cache", "MISS");
    res.status(200).json({ success: true, doctors });

  } catch (error) { next(error); }
});

router.patch("/doctors/:id", authGuard, authorize("doctor"), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid doctor id" });

    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ success: false, message: "Doctor not found" });

    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();

    doctorCache.del(doctorKey);
    res.status(200).json({ success: true, doctor });

  } catch (error) { next(error); }
});

router.post("/appointments", authGuard, authorize("patient"), validateAppointment, async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.body.doctorId);
    if (!doctor) return res.status(400).json({ success: false, message: "Doctor does not exist" });

    if (!doctor.isAvailable) return res.status(400).json({ success: false, message: "Doctor is not available" });
    const date = new Date(req.body.date);
    date.setUTCHours(0, 0, 0, 0);

    const clash = await Appointment.findOne({ doctorId: doctor._id, date, timeSlot: req.body.timeSlot, status: { $ne: "cancelled" } });

    if (clash) return res.status(409).json({ success: false, message: "This slot is already booked" });

    const fee = req.body.visitType === "video" ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee;

    const appointmentNo = `MS${Date.now()}${Math.floor(100 + Math.random() * 900)}`;
    const appointment = await Appointment.create({
      appointmentNo, patientId: req.user.id, doctorId: doctor._id, date,
      timeSlot: req.body.timeSlot, visitType: req.body.visitType, fee
    });

    appointmentEvents.emit("appointment-booked", {
      appointmentNo, doctorName: doctor.name,
      date: date.toISOString().slice(0, 10), timeSlot: appointment.timeSlot
    });

    const saved = await Appointment.findById(appointment._id).populate("doctorId", "name specialization");
    res.status(201).json({ success: true, appointment: saved });

  } catch (error) { next(error); }
});

router.get("/appointments/my", authGuard, authorize("patient"), async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .populate("doctorId", "name specialization").sort({ date: -1, timeSlot: 1 });
    res.status(200).json({ success: true, appointments });
  } catch (error) { next(error); }
});

router.get("/appointments/doctor", authGuard, authorize("doctor"), async (req, res, next) => {
  try {
    const doctorUser = await User.findById(req.user.id);
    if (!doctorUser) return res.status(404).json({ success: false, message: "Doctor account not found" });

    const doctor = await Doctor.findOne({ name: doctorUser.name });
    if (!doctor) return res.status(404).json({ success: false, message: "Doctor profile not found" });

    const appointments = await Appointment.find({ doctorId: doctor._id })
      .populate("patientId", "name phone email")
      .populate("doctorId", "name specialization")
      .sort({ date: -1, timeSlot: 1 });

    res.status(200).json({ success: true, appointments });
  } catch (error) { next(error); }
});

router.patch("/appointments/:id/cancel", authGuard, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid appointment id" });
    const appointment = await Appointment.findById(req.params.id).populate("doctorId", "name specialization");
    if (!appointment) return res.status(404).json({ success: false, message: "Appointment not found" });
    if (String(appointment.patientId) !== req.user.id) return res.status(403).json({ success: false, message: "You can cancel only your own appointment" });
    if (appointment.status !== "booked") return res.status(400).json({ success: false, message: "Only booked appointments can be cancelled" });
    appointment.status = "cancelled";
    await appointment.save();
    res.status(200).json({ success: true, appointment });
  } catch (error) { next(error); }
});

router.patch("/appointments/:id/status", authGuard, authorize("doctor"), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid appointment id" });
    const appointment = await Appointment.findById(req.params.id).populate("doctorId", "name specialization");
    if (!appointment) return res.status(404).json({ success: false, message: "Appointment not found" });

    const doctorUser = await User.findById(req.user.id);
    const doctor = await Doctor.findOne({ name: doctorUser?.name });
    if (!doctor || String(appointment.doctorId._id) !== String(doctor._id)) {
      return res.status(403).json({ success: false, message: "This appointment belongs to another doctor" });
    }

    const order = ["booked", "checked-in", "in-consultation", "completed"];
    const nextStatus = order[order.indexOf(appointment.status) + 1];
    if (!nextStatus || req.body.status !== nextStatus) {
      return res.status(400).json({ success: false, message: "Status can only move forward one step" });
    }
    appointment.status = nextStatus;
    await appointment.save();
    res.status(200).json({ success: true, appointment });
  } catch (error) { next(error); }
});

export default router;
