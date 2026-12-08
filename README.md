# MediSlot — AWDF External Practical (`24AIML016`)

Clinic appointment booking system built for the Advanced Web Development Frameworks external practical.

## Repository Structure

```text
ITUE301-EXT-PRAC-24AIML016-BATCH-A-SET-B/
├── medislot-client/   # Tasks 1 & 2: React + Vite frontend
├── medislot-server/   # Tasks 3 & 4: Express + MongoDB REST API & Mongoose schemas
└── README.md
```

## Getting Started

### Backend (`medislot-server`)

```bash
cd medislot-server
npm install
npm run seed    # seeds 4 doctors + demo doctor/patient accounts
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
2. It uses standard HTTP methods (`GET`, `POST`, `PATCH`) with appropriate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), stopping short of Level 3 because responses do not embed HATEOAS hypermedia links.

## Performance Evidence (Task 2 — Lazy Loading `DoctorPanel`)

| Build Configuration | Main JS Bundle (`dist/assets/index-*.js`) | Gzip Size | Separate `DoctorPanel` Chunk |
| --- | --- | --- | --- |
| Before lazy loading (static import) | `175.55 kB` (`index-Q5TJGB6b.js`) | `56.91 kB` | None (bundled in main) |
| After lazy loading (`React.lazy` + `Suspense`) | `176.50 kB` (`index-xhiuf4I-.js`) | `57.35 kB` | `0.31 kB` (`0.23 kB` gzip) — `DoctorPanel-jwX9-dnA.js` |

See [medislot-client/README.md](./medislot-client/README.md) and [medislot-server/README.md](./medislot-server/README.md) for detailed configuration, endpoints, and demo credentials.
