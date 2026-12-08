import NodeCache from "node-cache";

export const DOCTORS_CACHE_KEY = "doctors:all";

// 60-second TTL in-memory cache for GET /api/v1/doctors.
export const doctorsCache = new NodeCache({ stdTTL: 60 });
