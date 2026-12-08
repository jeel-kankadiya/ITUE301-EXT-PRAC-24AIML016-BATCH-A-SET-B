# MediSlot — AWDF External Practical (`24AIML016`)

Clinic appointment booking system built for the Advanced Web Development Frameworks external practical.

## Repository Structure

```text
ITUE301-EXT-PRAC-24AIML016-BATCH-A-SET-B/
├── medislot-client/   # Tasks 1 & 2: React + Vite frontend
├── medislot-server/   # Tasks 3, 4 & 5: Express + MongoDB REST API, caching & events
└── README.md
```

## Getting Started

### Backend (`medislot-server`)

```bash
cd medislot-server
npm install
npm run seed    # seeds 4 doctors + demo doctor/patient accounts and syncs indexes
npm run dev     # http://localhost:5000
```

### Frontend (`medislot-client`)

```bash
cd medislot-client
npm install
npm run dev     # http://localhost:5173
```

To create a production build (and inspect the lazy-loaded `DoctorPanel` chunk):

```bash
cd medislot-client
npm run build
```

## Richardson Maturity Model (Task 3 — Express API)

**Level Reached: Level 2 (HTTP Verbs & Status Codes)**

1. The API exposes distinct resource-oriented URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/:id/cancel`) rather than tunnelling all operations through a single RPC endpoint (Levels 0/1).
2. It uses standard HTTP methods (`GET`, `POST`, `PATCH`) and meaningful HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), stopping short of Level 3 because responses do not embed HATEOAS hypermedia links.

## Performance Evidence (Task 2 — Lazy Loading `DoctorPanel`)

| Build Configuration | Main JS Bundle (`dist/assets/index-*.js`) | Gzip Size | Separate `DoctorPanel` Chunk |
| --- | --- | --- | --- |
| Before lazy loading (static import) | `175.55 kB` (`index-Q5TJGB6b.js`) | `56.91 kB` | None (bundled in main) |
| After lazy loading (`React.lazy` + `Suspense`) | `176.50 kB` (`index-xhiuf4I-.js`) | `57.35 kB` | `0.31 kB` (`0.23 kB` gzip) — `DoctorPanel-jwX9-dnA.js` |

## Caching & Event-Driven Processing Evidence (Task 5)

### `GET /api/v1/doctors` Response Times (`X-Cache: MISS` vs `X-Cache: HIT`)

| Run | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| Run 1 | `9.43` | `2.49` |
| Run 2 (after `PATCH` invalidation) | `5.09` | `2.34` |
| Run 3 (after `PATCH` invalidation) | `4.91` | `3.80` |
| **Average** | **`6.48 ms`** | **`2.88 ms`** |

Cache hits eliminate the MongoDB query and Mongoose serialization overhead (server-side handler time dropped from `4.40 ms` average on `MISS` to `0.83 ms` on `HIT`), cutting overall HTTP response latency by more than half.

### Async Event-Driven Reminder Console Evidence

```text
[REMINDER] start 2026-12-08T08:40:50.657Z | MS1796719250644600 | Dr. Anita Sharma | 2026-12-29 11:30
[POST] [/api/v1/appointments] [201] [19.3 ms]
[REMINDER] done  2026-12-08T08:40:52.670Z | MS1796719250644600 | SMS reminder sent
```

### Scaling Analysis (3 Backend Instances Behind a Load Balancer)

With 3 instances behind a load balancer, in-memory `node-cache` becomes inconsistent across instances (`PATCH /doctors/:id` on Instance A leaves stale doctor availability in Instances B and C until TTL expiry), so it must be replaced with a shared external cache like **Redis**. An in-process `EventEmitter` only notifies listeners inside the emitting instance and loses pending reminders if that container restarts, so it should be replaced with a durable message queue/broker such as **BullMQ (Redis)** or **RabbitMQ/SQS** consumed by background workers. When two patients book the same slot concurrently on different instances, separate `findOne` checks can both pass before either writes (a TOCTOU race), requiring an atomic check-and-insert enforced by **MongoDB's partial unique index** (`{ doctorId: 1, date: 1, timeSlot: 1 }`) or distributed locks/transactions. Externalizing cache, background queues, and uniqueness enforcement keeps every API instance **stateless**, allowing horizontal scaling behind the load balancer without sticky sessions or lost state.

See [medislot-client/README.md](./medislot-client/README.md) and [medislot-server/README.md](./medislot-server/README.md) for detailed configuration, endpoints, and demo credentials.
