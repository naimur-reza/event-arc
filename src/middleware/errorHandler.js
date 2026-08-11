// ============================================================
// Global error handlers (src/middleware/errorHandler.js)
// ============================================================
// Express calls `next(err)` to skip forward to the FIRST
// middleware that has 4 parameters (err, req, res, next).
// Without these two functions, a thrown database error would
// make Express return HTML instead of clean JSON.
// ============================================================

// Handles 404s: any route that was never matched falls here.
function notFound(req, res, next) {
  res.status(404).json({ error: 'Route not found' });
}

// Handles every error that reached `next(err)`.
// Logs the real error for the developer, but only tells the
// client a generic message (don't leak DB internals).
function errorHandler(err, req, res, next) {
  // mysql2 puts the real problem in sqlMessage/code; err.message is
  // sometimes empty, so fall back to those fields for a useful response.
  const detail =
    err.sqlMessage ||
    err.message ||
    (err.code ? `Database error (${err.code})` : 'Internal server error');

  console.error('ERROR:', detail);

  if (res.headersSent) {
    // Response already started; hand off to Express's default.
    return next(err);
  }

  res.status(err.status || 500).json({ error: detail });
}

module.exports = { notFound, errorHandler };