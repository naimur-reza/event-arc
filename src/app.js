// ============================================================
// App setup (src/app.js)
// ============================================================
// Builds the Express app WITHOUT starting the server, so tests
// could import it later. server.js is the only file that calls
// app.listen().
// ============================================================

const path = require('path');
const express = require('express');
const eventsRoute = require('./routes/events');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Serve the frontend (public/ folder) as static files.
// index.html at http://localhost:3000/
app.use(express.static(path.join(__dirname, '..', 'public')));

// Read JSON request bodies (needed by POST / PUT).
app.use(express.json());

// Simple log line per request, handy during development.
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  next();
});

// ---- Routes -------------------------------------------------
// All event endpoints live under /api/events.
app.use('/api/events', eventsRoute);

// ---- Error handling (must be registered LAST) ---------------
app.use(notFound);       // catches unknown routes
app.use(errorHandler);   // catches errors passed via next(err)

module.exports = app;