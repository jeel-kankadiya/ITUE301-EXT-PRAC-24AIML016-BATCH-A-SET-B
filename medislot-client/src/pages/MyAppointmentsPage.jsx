import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { fetchMyAppointments, cancelAppointment } from "../services/api.js";
import AppointmentCard from "../components/AppointmentCard.jsx";

const STATUS_OPTIONS = [
  "All",
  "booked",
  "checked-in",
  "in-consultation",
  "completed",
  "cancelled",
];

const VISIT_TYPE_OPTIONS = ["All", "in-person", "video"];

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [visitTypeFilter, setVisitTypeFilter] = useState("All");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    fetchMyAppointments(token)
      .then((data) => {
        if (active) setAppointments(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate("/", { replace: true });
          return;
        }
        setError("Unable to load your appointments. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  // The page owns the API call; the card only calls this callback.
  const handleCancel = async (id) => {
    setError("");
    try {
      const updated = await cancelAppointment(token, id);
      setAppointments((list) =>
        list.map((a) => {
          const matches =
            (a._id && updated?._id && a._id === updated._id) ||
            a._id === id ||
            a.appointmentNo === (updated?.appointmentNo ?? id);
          return matches ? { ...a, ...updated } : a;
        })
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }
      setError(err.message || "Unable to cancel appointment.");
    }
  };

  if (loading) return <p className="status-msg">Loading your appointments…</p>;

  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === "All" || a.status === statusFilter) &&
      (visitTypeFilter === "All" || a.visitType === visitTypeFilter)
  );

  return (
    <section>
      <div className="page-header">
        <h1>My appointments</h1>
        <div className="filters">
          <label>
            Status
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
          <label>
            Visit type
            <select
              aria-label="Filter by visit type"
              value={visitTypeFilter}
              onChange={(e) => setVisitTypeFilter(e.target.value)}
            >
              {VISIT_TYPE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      {!error && appointments.length === 0 ? (
        <p className="muted">
          No appointments yet. <Link to="/book">Book your first visit</Link>.
        </p>
      ) : !error && filteredAppointments.length === 0 ? (
        <p className="muted">No appointments match the selected filters.</p>
      ) : (
        <div className="grid">
          {filteredAppointments.map((a) => (
            <AppointmentCard
              key={a._id ?? a.appointmentNo}
              id={a._id}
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
