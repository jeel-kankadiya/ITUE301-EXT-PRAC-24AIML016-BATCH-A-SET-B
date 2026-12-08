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

  if (loading) {
    return (
      <div className="status-msg" role="status">
        <span className="spinner" aria-hidden="true" />
        <span>Loading your appointments…</span>
      </div>
    );
  }

  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === "All" || a.status === statusFilter) &&
      (visitTypeFilter === "All" || a.visitType === visitTypeFilter)
  );

  const upcomingCount = appointments.filter((a) =>
    ["booked", "checked-in", "in-consultation"].includes(a.status)
  ).length;
  const completedCount = appointments.filter((a) => a.status === "completed").length;
  const cancelledCount = appointments.filter((a) => a.status === "cancelled").length;

  return (
    <section>
      <div className="page-header">
        <div>
          <span className="eyebrow">Patient Dashboard</span>
          <h1>My appointments</h1>
        </div>
        <Link to="/book" className="btn">
          + Book visit
        </Link>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total visits</div>
          <div className="kpi-value">{appointments.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Active / Upcoming</div>
          <div className="kpi-value">{upcomingCount}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Completed</div>
          <div className="kpi-value">{completedCount}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Cancelled</div>
          <div className="kpi-value">{cancelledCount}</div>
        </div>
      </div>

      <div className="toolbar">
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

        <span className="results-count">
          Showing {filteredAppointments.length} of {appointments.length}
        </span>
      </div>

      {error && <p className="error">{error}</p>}

      {!error && appointments.length === 0 ? (
        <div className="empty-state">
          <h2>No appointments yet</h2>
          <p className="muted">
            Schedule your first in-person or video consultation with a specialist.
          </p>
          <div style={{ marginTop: "1rem" }}>
            <Link to="/book" className="btn">Book your first visit</Link>
          </div>
        </div>
      ) : !error && filteredAppointments.length === 0 ? (
        <div className="empty-state">
          <h2>No matching appointments</h2>
          <p className="muted">Try clearing or changing your status or visit-type filters.</p>
        </div>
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
