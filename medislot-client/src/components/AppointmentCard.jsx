import { formatDate } from "../utils/formatDate.js";

const STATUS_COLORS = {
  booked: { bg: "#dbeafe", fg: "#1e40af" },
  "checked-in": { bg: "#ccfbf1", fg: "#0f766e" },
  "in-consultation": { bg: "#ffedd5", fg: "#c2410c" },
  completed: { bg: "#dcfce7", fg: "#166534" },
  cancelled: { bg: "#e5e7eb", fg: "#4b5563" },
};

// Presentational only: receives data + onCancel, never calls the API.
export default function AppointmentCard({
  id, appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel,
}) {
  const colors = STATUS_COLORS[status] ?? STATUS_COLORS.cancelled;

  return (
    <article className="appt-card">
      <div className="appt-top">
        <h3>{appointmentNo}</h3>
        <span className="pill" style={{ background: colors.bg, color: colors.fg }}>
          {status}
        </span>
      </div>

      <p className="appt-doctor">
        {doctorName}
        {visitType === "video" && <span className="tag-video">VIDEO</span>}
      </p>

      <dl className="appt-meta">
        <div><dt>Date</dt><dd>{formatDate(date)}</dd></div>
        <div><dt>Time</dt><dd>{timeSlot}</dd></div>
        <div><dt>Visit</dt><dd>{visitType}</dd></div>
        <div><dt>Fee</dt><dd>₹{fee}</dd></div>
      </dl>

      {status === "booked" && (
        <button className="btn btn-danger" onClick={() => onCancel(id ?? appointmentNo)}>
          Cancel
        </button>
      )}
    </article>
  );
}
