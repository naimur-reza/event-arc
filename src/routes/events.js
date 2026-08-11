// ============================================================
// Event Catalog routes (src/routes/events.js)  — MODULE 1
// ============================================================
// Everything a student needs to BROWSE events and a CR needs
// to PUBLISH events. Notice we protect query strings from SQL
// injection by always using `?` placeholders — never string
// concatenation.
//
// Endpoints:
//   GET    /api/events        → chronological feed (filterable)
//   GET    /api/events/:id    → one event's details
//   POST   /api/events        → create an event
//   PUT    /api/events/:id    → update an event
//   DELETE /api/events/:id    → delete an event
// ============================================================

const express = require('express');
const db = require('../db');

const router = express.Router();

// ------------------------------------------------------------------
// Validation helper
// ------------------------------------------------------------------
// Returns an error message string, or null if the payload is valid.
// Kept as a separate function so POST and PUT share the same rules.
function validateEvent(payload) {
  if (!payload || typeof payload !== 'object') {
    return 'Request body must be a JSON object';
  }

  const { title, description, event_date, venue, max_seats, created_by } = payload;

  // 1. Required text fields
  if (!title || !String(title).trim()) return 'title is required';
  if (!description || !String(description).trim()) return 'description is required';
  if (!venue || !String(venue).trim()) return 'venue is required';

  // 2. event_date must be a real date
  if (!event_date || isNaN(Date.parse(event_date))) {
    return 'event_date must be a valid date (e.g. 2025-06-05 10:00:00)';
  }
  // ...and must be in the future (you can't publish a past event)
  if (new Date(event_date) <= new Date()) {
    return 'event_date must be in the future';
  }

  // 3. max_seats must be a whole number of at least 1
  const seats = parseInt(max_seats, 10);
  if (isNaN(seats) || seats < 1) return 'max_seats must be an integer >= 1';

  // 4. created_by must be present (a real user id) — checked in the DB too
  const creator = parseInt(created_by, 10);
  if (isNaN(creator)) return 'created_by must be a user id';

  return null; // all good
}

// ------------------------------------------------------------------
// SELECT fields shared by the list and detail queries.
// We pick explicit columns (instead of e.*) so the JSON response
// is exactly what the frontend needs.
// ------------------------------------------------------------------
const EVENT_COLUMNS = `
  e.event_id, e.title, e.description, e.event_date, e.venue,
  e.max_seats, e.created_at,

  -- Creator info (joined from users)
  u.name        AS creator_name,
  u.department  AS department,

  -- Live registration stats (joined from rsvps)
  COUNT(r.rsvp_id)                     AS registered_count,
  (COUNT(r.rsvp_id) >= e.max_seats)    AS is_full
`;

// ------------------------------------------------------------------
// GET /api/events
// The chronological feed. Optional query filters:
//   ?department=CSE            → only events from that department
//   ?from=2025-06-01&to=...    → only events inside a date range
// ------------------------------------------------------------------
router.get('/', async (req, res, next) => {
  try {
    const conditions = []; // WHERE clauses
    const params = [];     // matching ? placeholders

    // Department filter (matches the event creator's department)
    if (req.query.department) {
      conditions.push('u.department = ?');
      params.push(String(req.query.department));
    }

    // Date range filters (values are parsed by MySQL as DATETIME)
    if (req.query.from) {
      conditions.push('e.event_date >= ?');
      params.push(String(req.query.from));
    }
    if (req.query.to) {
      conditions.push('e.event_date <= ?');
      params.push(String(req.query.to));
    }

    // Join every filter into "WHERE ... AND ..." (or empty string)
    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const sql = `
      SELECT ${EVENT_COLUMNS}
      FROM events e
      JOIN users  u ON u.user_id = e.created_by
      LEFT JOIN rsvps r ON r.event_id = e.event_id
      ${whereClause}
      GROUP BY e.event_id
      ORDER BY e.event_date ASC
    `;

    const [rows] = await db.query(sql, params);
    res.json({ count: rows.length, events: rows });
  } catch (err) {
    next(err); // delegate to the global error handler
  }
});

// ------------------------------------------------------------------
// GET /api/events/:id
// Returns one event, or 404 if it doesn't exist.
// ------------------------------------------------------------------
router.get('/:id', async (req, res, next) => {
  try {
    const eventId = parseInt(req.params.id, 10);
    if (isNaN(eventId)) {
      return res.status(400).json({ error: 'Invalid event id' });
    }

    const sql = `
      SELECT ${EVENT_COLUMNS}
      FROM events e
      JOIN users  u ON u.user_id = e.created_by
      LEFT JOIN rsvps r ON r.event_id = e.event_id
      WHERE e.event_id = ?
      GROUP BY e.event_id
    `;

    const [rows] = await db.query(sql, [eventId]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// ------------------------------------------------------------------
// POST /api/events
// Publish a new event. Body example:
//   {
//     "title": "CSE Workshop",
//     "description": "Hands-on session",
//     "event_date": "2025-07-01 10:00:00",
//     "venue": "Lab-404",
//     "max_seats": 40,
//     "created_by": 1
//   }
// ------------------------------------------------------------------
router.post('/', async (req, res, next) => {
  try {
    const error = validateEvent(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    const { title, description, event_date, venue, max_seats, created_by } = req.body;

    // Check the creator actually exists (the FK would block bad ids,
    // but this gives the client a friendlier message first).
    const [creatorRows] = await db.query(
      'SELECT user_id FROM users WHERE user_id = ?',
      [parseInt(created_by, 10)]
    );
    if (creatorRows.length === 0) {
      return res.status(400).json({ error: 'created_by does not match any user' });
    }

    const sql = `
      INSERT INTO events (title, description, event_date, venue, max_seats, created_by)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const [result] = await db.query(sql, [
      title,
      description,
      event_date,
      venue,
      parseInt(max_seats, 10),
      parseInt(created_by, 10)
    ]);

    // 201 = Created. `result.insertId` is the new event's primary key.
    res.status(201).json({ eventId: result.insertId, message: 'Event created' });
  } catch (err) {
    next(err);
  }
});

// ------------------------------------------------------------------
// PUT /api/events/:id
// Update any editable field of an existing event.
// ------------------------------------------------------------------
router.put('/:id', async (req, res, next) => {
  try {
    const eventId = parseInt(req.params.id, 10);
    if (isNaN(eventId)) {
      return res.status(400).json({ error: 'Invalid event id' });
    }

    const error = validateEvent(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    const { title, description, event_date, venue, max_seats } = req.body;

    const sql = `
      UPDATE events
      SET title = ?, description = ?, event_date = ?, venue = ?, max_seats = ?
      WHERE event_id = ?
    `;
    const [result] = await db.query(sql, [
      title,
      description,
      event_date,
      venue,
      parseInt(max_seats, 10),
      eventId
    ]);

    // result.affectedRows is 0 when the id doesn't exist → 404
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json({ eventId, message: 'Event updated' });
  } catch (err) {
    next(err);
  }
});

// ------------------------------------------------------------------
// DELETE /api/events/:id
// Remove an event. If students already RSVP'd, the FK `ON DELETE
// CASCADE` removes their registrations too.
// ------------------------------------------------------------------
router.delete('/:id', async (req, res, next) => {
  try {
    const eventId = parseInt(req.params.id, 10);
    if (isNaN(eventId)) {
      return res.status(400).json({ error: 'Invalid event id' });
    }

    const [result] = await db.query('DELETE FROM events WHERE event_id = ?', [eventId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.status(204).end(); // 204 = No Content (successful delete)
  } catch (err) {
    next(err);
  }
});

module.exports = router;