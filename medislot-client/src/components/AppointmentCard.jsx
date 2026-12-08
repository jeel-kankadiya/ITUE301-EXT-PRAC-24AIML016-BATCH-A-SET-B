import { formatDate } from "../utils/formatDate.js";

const STATUS_COLORS = {
  booked: { bg: "#dbeafe", fg: "#1e40af", border: "#2563eb" },
  "checked-in": { bg: "#ccfbf1", fg: "#0f766e", border: "#0d9488" },
  "in-consultation": { bg: "#ffedd5", fg: "#c2410c", border: "#ea580c" },
  completed: { bg: "#dcfce7", fg: "#166534", border: "#16a34a" },
  cancelled: { bg: "#f1f5f9", fg: "#475569", border: "#94a3b8" },
};

function getInitials(name = "") {
  const parts = String(name).replace(/^Dr\.\s*/i, "").trim().split(/\s+/);
  return parts.slice(0, 2).map((p) => p.charAt(0).toUpperCase()).join("") || "DR";
}

// Presentational only: receives data + onCancel, never calls the API.
export default function AppointmentCard({
  id, appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel,
}) {
  const colors = STATUS_COLORS[status] ?? STATUS_COLORS.cancelled;

  return (
    <article
      className="appt-card"
      style={{ "--accent-color": colors.border }}
    >
      <div className="appt-top">
        <h3>{appointmentNo}</h3>
        <span className="pill" style={{ background: colors.bg, color: colors.fg }}>
          <span className="pill-dot" aria-hidden="true" />
          {status}
        </span>
      </div>

      <div className="appt-doctor">
        <span className="doctor-identity">
          <span className="doctor-avatar" aria-hidden="true">
            {getInitials(doctorName)}
          </span>
          <span>{doctorName}</span>
        </span>
        {visitType === "video" && <span className="tag-video">VIDEO</span>}
      </div>

      <dl className="appt-meta">
        <div><dt>Date</dt><dd>{formatDate(date)}</dd></div>
        <div><dt>Time</dt><dd>{timeSlot}</dd></div>
        <div><dt>Visit</dt><dd>{visitType}</dd></div>
        <div><dt>Fee</dt><dd>₹{fee}</dd></div>
      </dl>

      {status === "booked" && (
        <button className="btn btn-danger" onClick={() => onCancel(id ?? appointmentNo)}>
          Cancel appointment
        </button>
      )}
    </article>
  );
}
