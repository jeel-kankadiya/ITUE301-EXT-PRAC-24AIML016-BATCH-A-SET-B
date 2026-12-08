# MediSlot Server (Tasks 3, 4 & 5)

Express + Mongoose REST API with JWT authentication, schema validation, `node-cache` caching, and event-driven background processing for MediSlot.

## Setup & Run

```bash
npm install
npm run seed    # inserts 4 doctors + doctor@medislot.com / patient@medislot.com and syncs indexes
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
| `GET` | `/api/v1/doctors` | Public | List doctors with fees (`node-cache` 60s TTL, `X-Cache: MISS \| HIT`) |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Toggle `isAvailable` and invalidate `doctors:all` cache |
| `POST` | `/api/v1/appointments` | Patient | Book an appointment, emit `appointment-booked`, return `201` immediately |
| `GET` | `/api/v1/appointments/my` | Patient | List patient appointments sorted newest-date first with `.populate('doctorId', 'name specialization')` |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner only | Cancel `booked` appointment (`403` if not owner, `400` if not `booked`) |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Forward-only status transition (`booked` → `checked-in` → `in-consultation` → `completed`) |

## Schemas & Indexes (Task 4)

All three schemas use `{ timestamps: true }`:

- **`User`**: `name` (required), `email` (required, unique, lowercase), `password` (required, `select: false`), `phone` (10-digit `/^\d{10}$/` pattern), `role` (`patient | doctor | admin`, default `patient`).
- **`Doctor`**: `name` (required), `specialization` (required), `consultationFee` (required, `100`–`5000`), `isAvailable` (Boolean, default `true`).
- **`Appointment`**: `appointmentNo` (required, unique), `patientId` (ref `User`), `doctorId` (ref `Doctor`), `date` (`Date` stored at UTC midnight), `timeSlot` (8 allowed slots), `visitType` (`in-person | video`, default `in-person`), `fee` (min `0`), `status` (default `booked`).
- **Compound Indexes on `Appointment`**:
  - `{ doctorId: 1, date: 1, timeSlot: 1 }` (unique partial index for active statuses so cancelled slots can be re-booked).
  - `{ patientId: 1, date: -1 }` (for `GET /api/v1/appointments/my` sorted by newest date first).

## Mapped Database Error Examples

- **Mongoose `ValidationError` → `400`**:
  ```json
  {
    "success": false,
    "message": "Phone must be a 10-digit number",
    "errors": ["Phone must be a 10-digit number"]
  }
  ```
- **MongoDB Duplicate Key (`code 11000`) → `409`**:
  ```json
  {
    "success": false,
    "message": "Email is already registered"
  }
  ```
- **Mongoose `CastError` (invalid ObjectId) → `400`**:
  ```json
  {
    "success": false,
    "message": "Invalid resource identifier"
  }
  ```

## Middleware (`/middleware`)

- `requestLogger.js`: logs `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]` on `res.on("finish")`.
- `authGuard.js`: verifies `Authorization: Bearer <token>`, sets `req.user = { id, role }`, returns `401` if missing/invalid/expired.
- `authorize.js`: returns `403` if `req.user.role` is not permitted.
- `validateAppointment.js`: validates `doctorId` (`mongoose.isValidObjectId`), non-past `date`, allowed `timeSlot`, and `visitType` with `400` before any database call.
- `notFound.js` & `errorHandler.js`: registered last, returning `{ success: false, message }` without stack traces.

## Caching & Event-Driven Processing (Task 5)

- `cache/doctorsCache.js`: `NodeCache({ stdTTL: 60 })` with single key `doctors:all`. `GET /api/v1/doctors` sets `X-Cache: HIT` or `MISS`, and `PATCH /api/v1/doctors/:id` deletes `doctors:all`.
- `events/appointmentEvents.js` & `listeners/reminderListener.js`: custom `AppointmentEvents extends EventEmitter` singleton registered once in `server.js`; `POST /api/v1/appointments` emits `appointment-booked` and returns `201` immediately while the listener simulates a 2-second SMS reminder with `try/catch` error isolation.

| Run | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| Run 1 | `9.43` | `2.49` |
| Run 2 | `5.09` | `2.34` |
| Run 3 | `4.91` | `3.80` |
| **Average** | **`6.48 ms`** | **`2.88 ms`** |

Cache hits bypass MongoDB round-trips and document serialization, reducing response latency by more than half.

```text
[REMINDER] start 2026-12-08T08:40:50.657Z | MS1796719250644600 | Dr. Anita Sharma | 2026-12-29 11:30
[POST] [/api/v1/appointments] [201] [19.3 ms]
[REMINDER] done  2026-12-08T08:40:52.670Z | MS1796719250644600 | SMS reminder sent
```

### Scaling Analysis (3 Instances Behind a Load Balancer)

With 3 instances behind a load balancer, in-memory `node-cache` diverges per instance so invalidation on one leaves stale reads on the other two; replace it with a shared **Redis** cache. An in-process `EventEmitter` only executes inside the emitting process and loses queued work on crash or restart; replace it with a durable broker such as **BullMQ (Redis)** or **RabbitMQ/SQS**. Concurrent `POST /appointments` calls for the same slot across different instances race past `findOne`, so enforce uniqueness atomically at the shared database using **MongoDB's partial unique index** (`{ doctorId: 1, date: 1, timeSlot: 1 }`) or distributed locks/transactions. Moving cache, events, and locks out of process memory preserves **stateless service design** so any instance can handle any request safely.

## Richardson Maturity Model

**Level Reached: Level 2 (HTTP Verbs & Status Codes)**

1. The API models domain entities with dedicated resource URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/:id/cancel`) instead of a single RPC endpoint (Levels 0/1).
2. Operations map cleanly to HTTP methods (`GET`, `POST`, `PATCH`) and standard status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without HATEOAS hypermedia controls required for Level 3.
