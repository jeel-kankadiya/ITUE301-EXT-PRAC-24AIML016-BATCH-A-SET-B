export const TIME_SLOTS = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
];

export const VISIT_TYPES = ["in-person", "video"];

export const APPOINTMENT_STATUSES = [
  "booked",
  "checked-in",
  "in-consultation",
  "completed",
  "cancelled",
];

export const NEXT_STATUS = {
  booked: "checked-in",
  "checked-in": "in-consultation",
  "in-consultation": "completed",
};

export function calculateFee(consultationFee, visitType) {
  if (typeof consultationFee !== "number") return 0;
  return visitType === "video"
    ? Math.round(consultationFee * 0.8)
    : consultationFee;
}
