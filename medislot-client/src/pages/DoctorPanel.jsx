// Lazy-loaded (separate chunk) via React.lazy + Suspense.
export default function DoctorPanel() {
  return (
    <section className="panel">
      <span className="eyebrow">Doctor Workspace</span>
      <h1>Doctor panel</h1>
      <p className="muted">
        Today's patients and status actions (check-in, start consultation, complete) will appear here.
      </p>
      <div className="workflow-steps" aria-label="Consultation workflow">
        <span className="workflow-chip">1. Booked</span>
        <span className="workflow-chip">2. Checked-in</span>
        <span className="workflow-chip">3. In consultation</span>
        <span className="workflow-chip">4. Completed</span>
      </div>
    </section>
  );
}
