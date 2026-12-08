# MediSlot Server (Task 3)

Express + Mongoose REST API with JWT authentication and role-based middleware for MediSlot.

## Setup & Run

```bash
npm install
npm run seed    # inserts 4 doctors + doctor@medislot.com / patient@medislot.com
npm run dev     # http://localhost:5000
```

Environment variables (`.env`):

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=medislot-dev-jwt-secret-change-in-production
JWT_EXPIRES_IN=1h
```

## Endpoints

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public | Register a patient (`bcrypt` hash, `role` forced to `patient`) |
| `POST` | `/api/v1/auth/login` | Public | Verify password and issue 1h JWT (`id`, `role`) |
| `GET` | `/api/v1/doctors` | Public | List doctors with consultation fees |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Toggle `isAvailable` |
| `POST` | `/api/v1/appointments` | Patient | Book an appointment (`validateAppointment` + slot check) |
| `GET` | `/api/v1/appointments/my` | Patient | List the authenticated patient's appointments |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner only | Cancel own appointment (`403` if not owner) |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Advance status (`booked` → `checked-in` → `in-consultation` → `completed`) |

## Middleware (`/middleware`)

- `requestLogger.js`: logs `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]` on `res.on("finish")`.
- `authGuard.js`: verifies `Authorization: Bearer <token>`, sets `req.user = { id, role }`, returns `401` if missing/invalid/expired.
- `authorize.js`: returns `403` if `req.user.role` is not permitted.
- `validateAppointment.js`: validates `doctorId` (`mongoose.isValidObjectId`), non-past `date`, allowed `timeSlot`, and `visitType` with `400` before any database call.
- `notFound.js` & `errorHandler.js`: registered last, returning `{ success: false, message }` without stack traces.

## Richardson Maturity Model

**Level Reached: Level 2 (HTTP Verbs & Status Codes)**

1. The API models domain entities with dedicated resource URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/:id/cancel`) instead of a single RPC endpoint (Levels 0/1).
2. Operations map cleanly to HTTP methods (`GET`, `POST`, `PATCH`) and standard status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without HATEOAS hypermedia controls required for Level 3.
