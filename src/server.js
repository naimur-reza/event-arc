// ============================================================
// Server entry point (src/server.js)
// ============================================================
// The ONLY place that starts the HTTP server. Kept tiny so the
// app's wiring stays readable in app.js.
// ============================================================

// Load .env into process.env BEFORE anything imports the DB.
require('dotenv').config();

const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`EventArc API listening on http://localhost:${PORT}`);
});