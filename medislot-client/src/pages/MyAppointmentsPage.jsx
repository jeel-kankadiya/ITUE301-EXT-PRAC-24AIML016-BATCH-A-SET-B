import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { fetchMyAppointments, cancelAppointment } from "../services/api.js";
import AppointmentCard from "../components/AppointmentCard.jsx";

export default function MyAppointmentsPage() {
  const { token } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMyAppointments(token)
      .then(setAppointments)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  // The page owns the API call; the card only calls this callback.
  const handleCancel = async (appointmentNo) => {
    try {
      await cancelAppointment(token, appointmentNo);
      setAppointments((list) =>
        list.map((a) => (a.appointmentNo === appointmentNo ? { ...a, status: "cancelled" } : a))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <p className="status-msg">Loading your appointments…</p>;

  return (
    <section>
      <h1>My appointments</h1>
      {error && <p className="error">{error}</p>}
      {appointments.length === 0 ? (
        <p className="muted">No appointments yet. <Link to="/book">Book your first visit</Link>.</p>
      ) : (
        <div className="grid">
          {appointments.map((a) => (
            <AppointmentCard
              key={a.appointmentNo}
              appointmentNo={a.appointmentNo}
              doctorName={a.doctorId?.name ?? a.doctorName}
              date={a.date}
              timeSlot={a.timeSlot}
              visitType={a.visitType}
              status={a.status}
              fee={a.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
