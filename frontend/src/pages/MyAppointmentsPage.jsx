import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import AppointmentCard from "../components/AppointmentCard";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`${API_URL}/appointments/my`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.status === 401) {
          logout();
          navigate("/");
          return;
        }
        const data = await response.json();
        if (!response.ok) throw new Error(data.message);
        setAppointments(data.appointments);
      } catch (error) {
        setError("Unable to load your appointments. Please try again.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [token, logout, navigate]);

  async function cancelAppointment(appointmentNo) {
    const appointment = appointments.find((item) => item.appointmentNo === appointmentNo);
    const response = await fetch(`${API_URL}/appointments/${appointment._id}/cancel`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await response.json();
    if (response.ok) {
      setAppointments((items) => items.map((item) => item._id === appointment._id ? data.appointment : item));
    } else {
      setError(data.message);
    }
  }

  const filtered = appointments.filter((item) =>
    (statusFilter === "All" || item.status === statusFilter) &&
    (typeFilter === "All" || item.visitType === typeFilter)
  );

  return (
    <main>
      <h1>My Appointments</h1>
      <label>Status</label>
      <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
        {["All", "booked", "checked-in", "in-consultation", "completed", "cancelled"].map((value) => <option key={value}>{value}</option>)}
      </select>
      <label>Visit type</label>
      <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
        {["All", "in-person", "video"].map((value) => <option key={value}>{value}</option>)}
      </select>
      {loading && <p>Loading appointments...</p>}
      {error && <p>{error}</p>}
      {!loading && filtered.map((item) => (
        <AppointmentCard
          key={item._id}
          appointmentNo={item.appointmentNo}
          doctorName={item.doctorId?.name || "Doctor"}
          date={item.date}
          timeSlot={item.timeSlot}
          visitType={item.visitType}
          status={item.status}
          fee={item.fee}
          onCancel={cancelAppointment}
        />
      ))}
    </main>
  );
}
