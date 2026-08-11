// ============================================================
// Database connection pool (src/db.js)
// ============================================================
// A tiny module that creates ONE MySQL connection pool and
// re-exports it. Every other file imports `db` from here, so
// we never have to repeat the connection config.
//
// mysql2 lets us use `await` on queries (promise interface)
// instead of nesting callbacks.
// ============================================================

const mysql = require('mysql2');

// Settings are read from the .env file (see .env.example).
// dotenv is loaded once in server.js, but we read process.env
// lazily here so the pool is built AFTER dotenv has run.
//
// A few notes for cloud hosts (e.g. Aiven):
//   - DB_PORT is required (Aiven never uses the default 3306).
//   - Aiven requires SSL; set DB_SSL=1 to enable it.
//   - connectTimeout makes a dead host fail fast with a clear
//     error instead of hanging the request for ~20 seconds.
const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  // Aiven / most managed MySQL need an encrypted connection.
  ssl: process.env.DB_SSL === '1' ? { rejectUnauthorized: false } : undefined,
  // Give up after 5s if the database cannot be reached.
  connectTimeout: 5000,
  // Keep a few connections open instead of opening one per request.
  connectionLimit: 10
});

// `.promise()` switches the pool from callbacks to Promises,
// which lets us use async/await everywhere.
module.exports = db.promise();