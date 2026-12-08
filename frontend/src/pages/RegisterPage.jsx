import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    try {
      await axios.post(`${API_URL}/auth/register`, { name, email, password, phone });

      setMessage("Registration successful. Please login.");
      setTimeout(() => navigate("/"), 800);
    } catch (error) {
      setMessage(error.response?.data?.message || error.message);
    }
  }

  return (
    <main>
      <h1>Register</h1>
      <form onSubmit={handleSubmit}>
        <label>Account role</label>
        <select value="patient" disabled>
          <option value="patient">Patient</option>
        </select>

        <label>Name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} required />

        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />

        <label>Phone</label>
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          pattern="[0-9]{10}"
          placeholder="10-digit phone number"
          required
        />

        <button type="submit">Register</button>
      </form>

      {message && <p>{message}</p>}
      <p>Already have an account? <Link to="/">Login</Link></p>
    </main>
  );
}
