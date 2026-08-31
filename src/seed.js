require("dotenv").config();
const fs = require("fs");
const path = require("path");
const db = require("./db");

async function runSeed() {
  console.log("Reading sql/seed.sql...");
  const sqlPath = path.join(__dirname, "..", "sql", "seed.sql");
  const content = fs.readFileSync(sqlPath, "utf8");

  // Remove comment lines and split by semicolon
  const cleanSql = content
    .split("\n")
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n");

  const queries = cleanSql
    .split(";")
    .map((q) => q.trim())
    .filter((q) => q.length > 0);

  for (const query of queries) {
    if (query.length > 0) {
      await db.query(query);
    }
  }

  console.log("✓ Seed queries executed successfully!");

  const [users] = await db.query("SELECT COUNT(*) AS c FROM users");
  const [events] = await db.query("SELECT COUNT(*) AS c FROM events");
  const [rsvps] = await db.query("SELECT COUNT(*) AS c FROM rsvps");

  console.log("Database Status:", {
    total_users: users[0].c,
    total_events: events[0].c,
    total_rsvps: rsvps[0].c,
  });

  const [breakdown] = await db.query(`
    SELECT
      e.event_id,
      e.title,
      e.max_seats,
      COUNT(r.rsvp_id) AS booked_seats,
      ROUND((COUNT(r.rsvp_id) / e.max_seats) * 100) AS pct_filled,
      IF(COUNT(r.rsvp_id) >= e.max_seats, 'FULL', 'OPEN') AS status
    FROM events e
    LEFT JOIN rsvps r ON r.event_id = e.event_id
    GROUP BY e.event_id
    ORDER BY e.event_id
  `);

  console.table(breakdown);
}

runSeed()
  .catch((err) => {
    console.error("Error seeding DB:", err);
    process.exit(1);
  })
  .finally(async () => {
    try {
      await db.end();
    } catch (e) {}
    process.exit(0);
  });
