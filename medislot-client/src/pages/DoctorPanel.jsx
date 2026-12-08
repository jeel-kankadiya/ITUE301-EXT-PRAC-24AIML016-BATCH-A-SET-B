// Lazy-loaded (separate chunk) via React.lazy + Suspense.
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
