/**
 * Global error handler registered last.
 * Maps Mongoose/database errors to meaningful JSON { success: false, message } with no stack trace.
 */
export function errorHandler(err, _req, res, _next) {
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors || {}).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: errors.join("; ") || "Validation error",
      errors,
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path || "resource"} identifier`,
    });
  }

  if (err.code === 11000) {
    let message = "Resource conflict: duplicate record";
    if (err.keyPattern?.email) {
      message = "Email is already registered";
    } else if (err.keyPattern?.doctorId) {
      message = "That slot is already booked for this doctor";
    } else if (err.keyPattern?.appointmentNo) {
      message = "Appointment number already exists";
    }
    return res.status(409).json({
      success: false,
      message,
    });
  }

  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }

  const status = err.statusCode || err.status || 500;
  const message =
    status >= 500 ? "Internal server error" : err.message || "Request failed";

  res.status(status).json({ success: false, message });
}
