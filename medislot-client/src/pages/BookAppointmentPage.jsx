import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { fetchDoctors, createAppointment } from "../services/api.js";
import { calculateFee, TIME_SLOTS } from "../utils/fee.js";

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Controlled inputs
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState("in-person");

  useEffect(() => {
    fetchDoctors()
      .then(setDoctors)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Derived during render: NOT stored in state.
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = calculateFee(selectedDoctor?.consultationFee, visitType);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await createAppointment(token, { doctorId, date, timeSlot, visitType, fee: payableFee });
      navigate("/my-appointments");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="status-msg">Loading doctors…</p>;

  const today = new Date().toISOString().slice(0, 10);

  return (
    <section className="panel narrow">
      <h1>Book an appointment</h1>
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
          <label className="radio">
            <input type="radio" name="visitType" value="in-person"
              checked={visitType === "in-person"} onChange={(e) => setVisitType(e.target.value)} />
            In-person
          </label>
          <label className="radio">
            <input type="radio" name="visitType" value="video"
              checked={visitType === "video"} onChange={(e) => setVisitType(e.target.value)} />
            Video (20% off)
          </label>
        </fieldset>

        <p className="fee">Payable fee: ₹{payableFee}</p>

        {error && <p className="error">{error}</p>}
        <button className="btn" disabled={submitting || !doctorId}>
          {submitting ? "Booking…" : "Book appointment"}
        </button>
      </form>
    </section>
  );
}
