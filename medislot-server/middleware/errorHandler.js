/**
 * Global error handler registered last.
 * Returns structured JSON { success: false, message } with no stack trace.
 */
export function errorHandler(err, _req, res, _next) {
  if (err.name === "ValidationError") {
    const firstMsg = Object.values(err.errors || {})[0]?.message || "Validation error";
    return res.status(400).json({ success: false, message: firstMsg });
  }

  if (err.name === "CastError") {
    return res.status(400).json({ success: false, message: "Invalid resource identifier" });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Resource conflict: duplicate record",
    });
  }

  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }

  const status = err.statusCode || err.status || 500;
  const message =
    status >= 500 ? "Internal server error" : err.message || "Request failed";

  res.status(status).json({ success: false, message });
}
