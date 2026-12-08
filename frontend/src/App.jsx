import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./AuthContext";
import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import BookAppointmentPage from "./pages/BookAppointmentPage";
import MyAppointmentsPage from "./pages/MyAppointmentsPage";
import "./App.css";
const DoctorPanel = lazy(() => import("./pages/DoctorPanel"));

function DoctorRoute() {
  const { role, token } = useAuth();
  if (!token) return <Navigate to="/" replace />;
  if (role !== "doctor") return <Navigate to="/my-appointments" replace />;
  return <DoctorPanel />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NavBar />
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/book" element={<ProtectedRoute><BookAppointmentPage /></ProtectedRoute>} />
          <Route path="/my-appointments" element={<ProtectedRoute><MyAppointmentsPage /></ProtectedRoute>} />
          <Route path="/doctor" element={
            <Suspense fallback={<p>Loading doctor tools…</p>}><DoctorRoute /></Suspense>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
