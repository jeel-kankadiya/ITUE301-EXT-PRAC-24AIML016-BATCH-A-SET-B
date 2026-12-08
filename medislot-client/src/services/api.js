// All HTTP calls live here. Components never talk to fetch directly.
// VITE_USE_MOCK=true  -> in-browser mock data (no backend needed)
// VITE_USE_MOCK=false -> real Express API at /api/v1
const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";
const BASE = "/api/v1";

async function request(path, { token, method = "GET", body } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
  return data;
}

/* ---------------- mock layer ---------------- */
const wait = (ms = 600) => new Promise((r) => setTimeout(r, ms));

const MOCK_DOCTORS = [
  { _id: "d1", name: "Dr. Anita Sharma", specialization: "Cardiology", consultationFee: 800, isAvailable: true },
  { _id: "d2", name: "Dr. Rahul Mehta", specialization: "Dermatology", consultationFee: 500, isAvailable: true },
  { _id: "d3", name: "Dr. Kavya Iyer", specialization: "Paediatrics", consultationFee: 600, isAvailable: true },
  { _id: "d4", name: "Dr. Sameer Khan", specialization: "Orthopaedics", consultationFee: 750, isAvailable: false },
];

function mockStore() {
  try {
    const saved = JSON.parse(localStorage.getItem("medislot_mock_appts"));
    if (saved) return saved;
  } catch { /* ignore */ }
  return [
    { appointmentNo: "APT-1001", doctorId: { _id: "d1", name: "Dr. Anita Sharma" }, date: "2026-12-15", timeSlot: "10:00", visitType: "in-person", fee: 800, status: "booked" },
    { appointmentNo: "APT-1002", doctorId: { _id: "d2", name: "Dr. Rahul Mehta" }, date: "2026-12-12", timeSlot: "09:30", visitType: "video", fee: 400, status: "checked-in" },
    { appointmentNo: "APT-1003", doctorId: { _id: "d3", name: "Dr. Kavya Iyer" }, date: "2026-12-10", timeSlot: "11:00", visitType: "in-person", fee: 600, status: "in-consultation" },
    { appointmentNo: "APT-1004", doctorId: { _id: "d1", name: "Dr. Anita Sharma" }, date: "2026-12-01", timeSlot: "12:00", visitType: "video", fee: 640, status: "completed" },
    { appointmentNo: "APT-1005", doctorId: { _id: "d2", name: "Dr. Rahul Mehta" }, date: "2026-11-28", timeSlot: "09:00", visitType: "in-person", fee: 500, status: "cancelled" },
  ];
}
let mockAppts = mockStore();
const persist = () => localStorage.setItem("medislot_mock_appts", JSON.stringify(mockAppts));

/* ---------------- public API ---------------- */
export async function loginRequest(email, password) {
  if (USE_MOCK) {
    await wait();
    if (!email || !password) throw new Error("Email and password are required");
    // Mock rule: emails starting with "doctor" get the doctor role.
    const role = email.toLowerCase().startsWith("doctor") ? "doctor" : "patient";
    return {
      token: "mock-jwt-token",
      user: { _id: "u1", name: email.split("@")[0], email, role },
    };
  }
  return request("/auth/login", { method: "POST", body: { email, password } });
}

export async function fetchDoctors() {
  if (USE_MOCK) {
    await wait(500);
    return MOCK_DOCTORS;
  }
  const data = await request("/doctors");
  return data.doctors ?? data;
}

export async function createAppointment(token, payload) {
  if (USE_MOCK) {
    await wait();
    const clash = mockAppts.find(
      (a) => a.doctorId._id === payload.doctorId && a.date === payload.date &&
             a.timeSlot === payload.timeSlot && a.status !== "cancelled"
    );
    if (clash) throw new Error("That slot is already booked for this doctor");
    const doc = MOCK_DOCTORS.find((d) => d._id === payload.doctorId);
    const appt = {
      appointmentNo: `APT-${1000 + mockAppts.length + 1}`,
      doctorId: { _id: doc._id, name: doc.name },
      date: payload.date, timeSlot: payload.timeSlot,
      visitType: payload.visitType, fee: payload.fee, status: "booked",
    };
    mockAppts = [appt, ...mockAppts];
    persist();
    return appt;
  }
  return request("/appointments", { token, method: "POST", body: payload });
}

export async function fetchMyAppointments(token) {
  if (USE_MOCK) {
    await wait(500);
    return [...mockAppts];
  }
  const data = await request("/appointments/my", { token });
  return data.appointments ?? data;
}

export async function cancelAppointment(token, appointmentNo) {
  if (USE_MOCK) {
    await wait(300);
    mockAppts = mockAppts.map((a) =>
      a.appointmentNo === appointmentNo ? { ...a, status: "cancelled" } : a
    );
    persist();
    return { ok: true };
  }
  return request(`/appointments/${appointmentNo}/cancel`, { token, method: "PATCH" });
}
