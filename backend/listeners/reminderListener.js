import appointmentEvents from "../events/appointmentEvents.js";

appointmentEvents.on("appointment-booked", async (data) => {
  try {
    console.log(`[REMINDER] start ${new Date().toISOString()} ${data.appointmentNo}`);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    console.log(`[REMINDER] done ${new Date().toISOString()} ${data.appointmentNo}`);
  } catch (error) {
    console.log("[REMINDER] error", error.message);
  }
});
