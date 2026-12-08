/**
 * Global request logger middleware.
 * Logs [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms] when the response finishes.
 */
export function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();
  res.on("finish", () => {
    const elapsedMs = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(
      `[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${elapsedMs.toFixed(1)} ms]`
    );
  });
  next();
}
