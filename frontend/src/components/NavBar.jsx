import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function NavBar() {
  const { token, role, logout } = useAuth();
  return (
    <nav className="nav">
      <Link to="/">MediSlot</Link>
      {!token && <Link to="/register">Register</Link>}
      {role === "patient" && <Link to="/book">Book Appointment</Link>}
      {role === "patient" && <Link to="/my-appointments">My Appointments</Link>}
      {role === "doctor" && <Link to="/doctor">Doctor Panel</Link>}
      {token && <button onClick={logout}>Logout</button>}
    </nav>
  );
}
