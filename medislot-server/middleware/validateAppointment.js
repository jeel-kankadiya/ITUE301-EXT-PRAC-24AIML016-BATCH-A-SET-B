import mongoose from "mongoose";
import { TIME_SLOTS, VISIT_TYPES } from "../constants.js";

function parseStrictIsoDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() + 1 !== m ||
    dt.getUTCDate() !== d
  ) {
    return null;
  }
  return value;
}

/**
 * Validates POST /api/v1/appointments payload before any database call.
 */
export function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body ?? {};

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid or missing doctorId",
    });
  }

  const parsedDate = parseStrictIsoDate(date);
  if (!parsedDate) {
    return res.status(400).json({
      success: false,
      message: "date must be a valid YYYY-MM-DD date",
    });
  }

  const now = new Date();
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate()
  ).padStart(2, "0")}`;
  if (parsedDate < todayIso) {
    return res.status(400).json({
      success: false,
      message: "date cannot be in the past",
    });
  }

  if (!TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `timeSlot must be one of: ${TIME_SLOTS.join(", ")}`,
    });
  }

  if (visitType !== undefined && !VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: `visitType must be one of: ${VISIT_TYPES.join(", ")}`,
    });
  }

  next();
}
