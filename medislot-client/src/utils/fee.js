// Fee rule: consultationFee, or 80% of it for a video visit (nearest rupee).
export function calculateFee(consultationFee, visitType) {
  if (typeof consultationFee !== "number") return 0;
  return visitType === "video"
    ? Math.round(consultationFee * 0.8)
    : consultationFee;
}

export const TIME_SLOTS = [
  "09:00", "09:30", "10:00", "10:30",
  "11:00", "11:30", "12:00", "12:30",
];
