# MediSlot Client (Task 1)

React + Vite frontend for the MediSlot clinic booking system.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # shows the separate DoctorPanel chunk (evidence for lazy loading)
```

## Mock vs real API
`.env` has `VITE_USE_MOCK=true`, so the app runs without a backend.
Set it to `false` once the Express API (Task 2) is running on port 5000;
Vite proxies `/api` to it.

## Demo logins (mock mode)
- Any email + password -> patient
- Email starting with `doctor` (e.g. doctor@medislot.com) -> doctor, can open `/doctor`

## Structure
```
src/
  components/  AppointmentCard, NavBar, ProtectedRoute
  pages/       LoginPage, BookAppointmentPage, MyAppointmentsPage, DoctorPanel (lazy)
  context/     AuthContext  ({ user, token, role }, login, logout)
  services/    api.js (fetch wrapper + mock layer)
  utils/       fee.js, formatDate.js
```
