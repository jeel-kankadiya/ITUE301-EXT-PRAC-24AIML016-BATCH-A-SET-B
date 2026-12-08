# MediSlot — AWDF External Practical (`24AIML016`)

Clinic appointment booking system built for the Advanced Web Development Frameworks external practical.

## Repository Structure

```text
ITUE301-EXT-PRAC-24AIML016-BATCH-A-SET-B/
├── medislot-client/   # Tasks 1 & 2: React + Vite frontend
└── README.md
```

## Getting Started (`medislot-client`)

```bash
cd medislot-client
npm install
npm run dev
```

To create a production build (and inspect the lazy-loaded `DoctorPanel` chunk):

```bash
cd medislot-client
npm run build
```

## Performance Evidence (Task 2 — Lazy Loading `DoctorPanel`)

| Build Configuration | Main JS Bundle (`dist/assets/index-*.js`) | Gzip Size | Separate `DoctorPanel` Chunk |
| --- | --- | --- | --- |
| Before lazy loading (static import) | `175.55 kB` (`index-Q5TJGB6b.js`) | `56.91 kB` | None (bundled in main) |
| After lazy loading (`React.lazy` + `Suspense`) | `176.50 kB` (`index-xhiuf4I-.js`) | `57.35 kB` | `0.31 kB` (`0.23 kB` gzip) — `DoctorPanel-jwX9-dnA.js` |

See [medislot-client/README.md](./medislot-client/README.md) for environment variables (`VITE_API_URL`, `VITE_USE_MOCK`), demo login credentials, and frontend architecture details.
