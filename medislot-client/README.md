# MediSlot Client (Tasks 1 & 2)

React + Vite frontend for the MediSlot clinic booking system.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # shows the separate DoctorPanel chunk (evidence for lazy loading)
npm run preview    # preview production build locally
```

## Environment & Mock vs Real API

Configure `medislot-client/.env`:

```env
VITE_API_URL=http://localhost:5000
VITE_USE_MOCK=true
```

- When `VITE_USE_MOCK=true`, the app uses the in-browser mock API (no backend required).
- When `VITE_USE_MOCK=false`, `src/services/api.js` connects to `${VITE_API_URL}/api/v1` (falling back to `/api/v1` via Vite's dev proxy if `VITE_API_URL` is unset).

## Demo logins (mock mode)

- Any email + password -> `patient` role
- Email starting with `doctor` (e.g. `doctor@medislot.com`) -> `doctor` role, can open `/doctor`

## Task 2 Features

- **`MyAppointmentsPage`**: fetches `GET /api/v1/appointments/my` inside `useEffect()` with `Authorization: Bearer <token>`, handles loading/error/401 (`logout()` + redirect to `/`), filters client-side by status and visit type without extra API requests, and cancels via `PATCH /api/v1/appointments/:id/cancel` updating state directly from the response.
- **`BookAppointmentPage`**: submits to `POST /api/v1/appointments` and displays the returned `appointmentNo` confirmation or the server's slot-clash error message.
- **`DoctorPanel` lazy loading**: loaded with `React.lazy` + `Suspense` (`"Loading doctor tools…"` fallback); non-doctor roles redirect to `/my-appointments`.

## Performance Evidence (`npm run build` Before vs. After Lazy Loading)

| Build Configuration | Main JS Bundle (`dist/assets/index-*.js`) | Gzip Size | Separate `DoctorPanel` Chunk |
| --- | --- | --- | --- |
| Before lazy loading (static import) | `175.55 kB` (`index-Q5TJGB6b.js`) | `56.91 kB` | None (bundled in main) |
| After lazy loading (`React.lazy` + `Suspense`) | `176.50 kB` (`index-xhiuf4I-.js`) | `57.35 kB` | `0.31 kB` (`0.23 kB` gzip) — `DoctorPanel-jwX9-dnA.js` |

`npm run build` output with `React.lazy`:

```text
dist/index.html                        0.41 kB │ gzip:  0.28 kB
dist/assets/index-B_XTjmUk.css         3.76 kB │ gzip:  1.33 kB
dist/assets/DoctorPanel-jwX9-dnA.js    0.31 kB │ gzip:  0.23 kB
dist/assets/index-xhiuf4I-.js        176.50 kB │ gzip: 57.35 kB
```

## Structure

```text
src/
  components/  AppointmentCard, NavBar, ProtectedRoute
  pages/       LoginPage, BookAppointmentPage, MyAppointmentsPage, DoctorPanel (lazy)
  context/     AuthContext  ({ user, token, role }, login, logout)
  services/    api.js (fetch wrapper + mock layer using VITE_API_URL)
  utils/       fee.js, formatDate.js
```
