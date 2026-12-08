import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import apiRouter from "./routes/api.js";
import requestLogger from "./middleware/requestLogger.js";
import "./listeners/reminderListener.js";

const app = express();
app.use(cors());
app.use(express.json());
app.use(requestLogger);
app.use("/api/v1", apiRouter);

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

app.use((error, req, res, next) => {
  if (error.name === "ValidationError") {
    const messages = Object.values(error.errors).map((item) => item.message);
    return res.status(400).json({ success: false, message: messages.join(", ") });
  }
  if (error.code === 11000) return res.status(409).json({ success: false, message: "This value already exists" });
  if (error.name === "CastError") return res.status(400).json({ success: false, message: "Invalid id or database value" });
  console.error(error);
  res.status(500).json({ success: false, message: "Internal server error" });
});

async function start() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected");
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`Server running on port ${port}`));
}

start().catch((error) => {
  console.error("Server start failed:", error.message);
  process.exit(1);
});
