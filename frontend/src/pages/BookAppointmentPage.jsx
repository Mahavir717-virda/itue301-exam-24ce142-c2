import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../AuthContext";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";
const slots = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30"];

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [doctor, setDoctor] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState(slots[0]);
  const [visitType, setVisitType] = useState("in-person");
  const [message, setMessage] = useState("");

  useEffect(() => {
    axios.get(`${API_URL}/doctors`)
      .then(({ data }) => setDoctors(data.doctors || []))
      .catch((error) => setMessage(error.response?.data?.message || error.message));
  }, []);

  const selectedDoctor = doctors.find((item) => item._id === doctor);
  const payableFee = selectedDoctor
    ? (visitType === "video" ? Math.round(selectedDoctor.consultationFee * 0.8) : selectedDoctor.consultationFee)
    : 0;

  async function submit(event) {
    event.preventDefault();
    setMessage("");
    try {
      const { data } = await axios.post(
        `${API_URL}/appointments`,
        { doctorId: doctor, date, timeSlot, visitType },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage(`Appointment booked: ${data.appointment.appointmentNo}`);
    } catch (error) {
      setMessage(error.response?.data?.message || error.message);
    }
  }

  return (
    <main>
      <h1>Book Appointment</h1>
      <form onSubmit={submit}>
        <label>Doctor</label>
        <select value={doctor} onChange={(e) => setDoctor(e.target.value)} required>
          <option value="">Choose a doctor</option>
          {doctors.filter((d) => d.isAvailable).map((d) => (
            <option key={d._id} value={d._id}>{d.name} - ₹{d.consultationFee}</option>
          ))}
        </select>
        <label>Date</label>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        <label>Time slot</label>
        <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
          {slots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
        </select>
        <label>Visit type</label>
        <select value={visitType} onChange={(e) => setVisitType(e.target.value)}>
          <option value="in-person">In-person</option>
          <option value="video">Video</option>
        </select>
        <p><strong>Payable fee: ₹{payableFee}</strong></p>
        <button type="submit">Book</button>
      </form>
      {message && <p>{message}</p>}
    </main>
  );
}
