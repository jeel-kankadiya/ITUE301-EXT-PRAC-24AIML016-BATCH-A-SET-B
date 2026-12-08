import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { fetchDoctors, createAppointment } from "../services/api.js";
import { calculateFee, TIME_SLOTS } from "../utils/fee.js";
import { formatDate } from "../utils/formatDate.js";

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [bookedAppointment, setBookedAppointment] = useState(null);

  // Controlled inputs
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState("in-person");

  useEffect(() => {
    let active = true;
    fetchDoctors(token)
      .then((data) => {
        if (active) setDoctors(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate("/", { replace: true });
          return;
        }
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  // Derived during render: NOT stored in state.
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = calculateFee(selectedDoctor?.consultationFee, visitType);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBookedAppointment(null);
    setSubmitting(true);
    try {
      const created = await createAppointment(token, {
        doctorId,
        date,
        timeSlot,
        visitType,
        fee: payableFee,
      });
      setBookedAppointment(created);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="status-msg" role="status">
        <span className="spinner" aria-hidden="true" />
        <span>Loading doctors…</span>
      </div>
    );
  }

  const today = new Date().toISOString().slice(0, 10);

  return (
    <section>
      <div className="page-header">
        <div>
          <span className="eyebrow">Schedule Visit</span>
          <h1>Book an appointment</h1>
        </div>
        <Link to="/my-appointments" className="btn" style={{ background: "#fff", color: "var(--brand)", border: "1px solid var(--line-strong)" }}>
          View my appointments
        </Link>
      </div>

      <div className="booking-layout">
        <div className="panel">
          {bookedAppointment && (
            <div className="success" role="status">
              <p>
                Appointment confirmed! Your appointment number is{" "}
                <strong>{bookedAppointment.appointmentNo}</strong>.
              </p>
              <p>
                <Link to="/my-appointments">Go to my appointments →</Link>
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="form">
            <label>
              Doctor
              <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required>
                <option value="">Select a doctor</option>
                {doctors.map((d) => (
                  <option key={d._id} value={d._id} disabled={!d.isAvailable}>
                    {d.name} · {d.specialization} · ₹{d.consultationFee}
                    {!d.isAvailable ? " (unavailable)" : ""}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Date
              <input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} required />
            </label>

            <label>
              Time slot
              <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
                {TIME_SLOTS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </label>

            <fieldset>
              <legend>Visit type</legend>
              <div className="radio-group">
                <label className={`radio${visitType === "in-person" ? " selected" : ""}`}>
                  <input type="radio" name="visitType" value="in-person"
                    checked={visitType === "in-person"} onChange={(e) => setVisitType(e.target.value)} />
                  In-person
                </label>
                <label className={`radio${visitType === "video" ? " selected" : ""}`}>
                  <input type="radio" name="visitType" value="video"
                    checked={visitType === "video"} onChange={(e) => setVisitType(e.target.value)} />
                  Video (20% off)
                </label>
              </div>
            </fieldset>

            {error && <p className="error">{error}</p>}
            <button className="btn" disabled={submitting || !doctorId}>
              {submitting ? "Booking…" : "Confirm & book appointment"}
            </button>
          </form>
        </div>

        <aside className="summary-card">
          <h2>Visit summary</h2>
          <dl className="summary-list">
            <div className="summary-row">
              <dt>Specialist</dt>
              <dd>{selectedDoctor ? selectedDoctor.name : "Not selected"}</dd>
            </div>
            <div className="summary-row">
              <dt>Department</dt>
              <dd>{selectedDoctor ? selectedDoctor.specialization : "—"}</dd>
            </div>
            <div className="summary-row">
              <dt>Date</dt>
              <dd>{date ? formatDate(date) : "—"}</dd>
            </div>
            <div className="summary-row">
              <dt>Time slot</dt>
              <dd>{timeSlot}</dd>
            </div>
            <div className="summary-row">
              <dt>Visit mode</dt>
              <dd>{visitType === "video" ? "Video (20% off)" : "In-person"}</dd>
            </div>
          </dl>
          <div className="summary-total">
            <span>Payable fee</span>
            <span className="fee">₹{payableFee}</span>
          </div>
        </aside>
      </div>
    </section>
  );
}
