import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../AuthContext";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

export default function DoctorPanel() {
  const { token } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function loadAppointments() {
    setLoading(true);
    setMessage("");
    try {
      const { data } = await axios.get(`${API_URL}/appointments/doctor`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAppointments(data.appointments);
    } catch (error) {
      setMessage(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAppointments();
  }, [token]);

  async function moveStatus(appointment) {
    const order = ["booked", "checked-in", "in-consultation", "completed"];
    const nextStatus = order[order.indexOf(appointment.status) + 1];
    if (!nextStatus) return;

    try {
      const { data } = await axios.patch(
        `${API_URL}/appointments/${appointment._id}/status`,
        { status: nextStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAppointments((items) =>
        items.map((item) => item._id === appointment._id ? data.appointment : item)
      );
    } catch (error) {
      setMessage(error.response?.data?.message || error.message);
    }
  }

  return (
    <main>
      <h1>Doctor Panel</h1>
      {loading && <p>Loading appointments...</p>}
      {message && <p>{message}</p>}
      {!loading && appointments.length === 0 && <p>No appointments found.</p>}

      {appointments.map((appointment) => (
        <article className="appointment-card" key={appointment._id}>
          <h3>{appointment.appointmentNo}</h3>
          <p>Patient: {appointment.patientId?.name || "Patient"}</p>
          <p>Phone: {appointment.patientId?.phone || "-"}</p>
          <p>Date: {new Date(appointment.date).toLocaleDateString("en-GB")}</p>
          <p>Time: {appointment.timeSlot}</p>
          <p>Visit: {appointment.visitType}</p>
          <p>Fee: ₹{appointment.fee}</p>
          <p>Status: {appointment.status}</p>
          {appointment.status !== "completed" && appointment.status !== "cancelled" && (
            <button onClick={() => moveStatus(appointment)}>Move to next status</button>
          )}
        </article>
      ))}
    </main>
  );
}
