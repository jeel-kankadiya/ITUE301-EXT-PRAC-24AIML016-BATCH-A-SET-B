// Lazy-loaded (separate chunk). Full patient-status workflow comes in Task 2.
export default function DoctorPanel() {
  return (
    <section className="panel">
      <h1>Doctor panel</h1>
      <p className="muted">
        Today's patients and status actions (check-in, start consultation, complete) will appear here.
      </p>
    </section>
  );
}
