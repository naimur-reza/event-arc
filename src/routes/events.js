// ============================================================
// Event Catalog & RSVP routes (src/routes/events.js)
// ============================================================
// Supports:
//   - Module A: Event Catalog & Publication (Feed, search, filter, CR publication)
//   - Module B: Role-based isolation & authorization
//   - Module C: Transactional RSVP & Live Organizer Roster Matrix
// ============================================================

const express = require("express");
const db = require("../db");
const {
  requireAuth,
  optionalAuth,
  authorizeRoleMiddleware,
} = require("../middleware/auth");

const router = express.Router();

// ------------------------------------------------------------------
// Validation helpers
// ------------------------------------------------------------------
function validateEvent(payload) {
  if (!payload || typeof payload !== "object") {
    return "Request body must be a JSON object";
  }

  const { title, description, event_date, venue, max_seats } = payload;

  if (!title || !String(title).trim()) return "title is required";
  if (!description || !String(description).trim())
    return "description is required";
  if (!venue || !String(venue).trim()) return "venue is required";

  if (!event_date || isNaN(Date.parse(event_date))) {
    return "event_date must be a valid date (e.g. 2026-09-05 10:00:00)";
  }

  const seats = parseInt(max_seats, 10);
  if (isNaN(seats) || seats < 1) return "max_seats must be an integer >= 1";

  return null;
}

function canReserveSeat(registeredCount, maxSeats) {
  const count = Number(registeredCount || 0);
  const cap = Number(maxSeats || 0);
  return count < cap;
}

function validateRsvpRequest(payload) {
  if (!payload || typeof payload !== "object") {
    return "Request body must be a JSON object";
  }

  if (
    payload.event_id === undefined ||
    payload.event_id === null ||
    payload.event_id === ""
  ) {
    return "event_id is required";
  }

  const eventId = parseInt(payload.event_id, 10);
  if (isNaN(eventId)) {
    return "event_id must be a valid integer";
  }

  return null;
}

// ------------------------------------------------------------------
// GET /api/events
// Public chronological feed with optional auth personalization.
// Filters:
//   ?department=CSE
//   ?from=YYYY-MM-DD
//   ?to=YYYY-MM-DD
//   ?search=keyword
//   ?status=open | full
// ------------------------------------------------------------------
router.get("/", optionalAuth, async (req, res, next) => {
  try {
    const conditions = [];
    const params = [];

    // Optional user RSVP tracking join
    const userId = req.user ? req.user.user_id : null;
    if (userId) {
      params.push(userId);
    }

    if (req.query.department) {
      conditions.push("u.department = ?");
      params.push(String(req.query.department));
    }

    if (req.query.from) {
      conditions.push("e.event_date >= ?");
      params.push(String(req.query.from));
    }

    if (req.query.to) {
      conditions.push("e.event_date <= ?");
      params.push(String(req.query.to));
    }

    if (req.query.search) {
      const searchVal = `%${String(req.query.search).trim()}%`;
      conditions.push(
        "(e.title LIKE ? OR e.description LIKE ? OR e.venue LIKE ? OR u.name LIKE ?)",
      );
      params.push(searchVal, searchVal, searchVal, searchVal);
    }

    const whereClause = conditions.length
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

    let havingClause = "";
    if (req.query.status === "open") {
      havingClause = "HAVING is_full = 0";
    } else if (req.query.status === "full") {
      havingClause = "HAVING is_full = 1";
    }

    const sql = `
      SELECT
        e.event_id,
        e.title,
        e.description,
        e.event_date,
        e.venue,
        e.max_seats,
        e.created_by,
        e.created_at,
        u.name AS creator_name,
        u.department AS department,
        COUNT(DISTINCT r.rsvp_id) AS registered_count,
        (COUNT(DISTINCT r.rsvp_id) >= e.max_seats) AS is_full
        ${
          userId
            ? ", (COUNT(DISTINCT r_user.rsvp_id) > 0) AS user_has_rsvped, MAX(r_user.rsvp_id) AS user_rsvp_id"
            : ", 0 AS user_has_rsvped, NULL AS user_rsvp_id"
        }
      FROM events e
      JOIN users u ON u.user_id = e.created_by
      LEFT JOIN rsvps r ON r.event_id = e.event_id
      ${
        userId
          ? "LEFT JOIN rsvps r_user ON r_user.event_id = e.event_id AND r_user.user_id = ?"
          : ""
      }
      ${whereClause}
      GROUP BY e.event_id
      ${havingClause}
      ORDER BY e.event_date ASC
    `;

    const [rows] = await db.query(sql, params);

    const formatted = rows.map((row) => ({
      ...row,
      is_full: Boolean(row.is_full),
      user_has_rsvped: Boolean(row.user_has_rsvped),
    }));

    res.json({ count: formatted.length, events: formatted });
  } catch (err) {
    next(err);
  }
});

// ------------------------------------------------------------------
// GET /api/events/mine
// Returns personalized events:
//   - If student: events the student has reserved/RSVP'd to.
//   - If CR: events created by this organizer.
// ------------------------------------------------------------------
router.get("/mine", requireAuth, async (req, res, next) => {
  try {
    const { user_id, role } = req.user;

    if (role === "cr") {
      const sql = `
        SELECT
          e.event_id,
          e.title,
          e.description,
          e.event_date,
          e.venue,
          e.max_seats,
          e.created_by,
          e.created_at,
          u.name AS creator_name,
          u.department AS department,
          COUNT(DISTINCT r.rsvp_id) AS registered_count,
          (COUNT(DISTINCT r.rsvp_id) >= e.max_seats) AS is_full
        FROM events e
        JOIN users u ON u.user_id = e.created_by
        LEFT JOIN rsvps r ON r.event_id = e.event_id
        WHERE e.created_by = ?
        GROUP BY e.event_id
        ORDER BY e.event_date ASC
      `;

      const [rows] = await db.query(sql, [user_id]);
      const formatted = rows.map((row) => ({
        ...row,
        is_full: Boolean(row.is_full),
        user_has_rsvped: false,
      }));
      return res.json({ count: formatted.length, events: formatted });
    }

    // Default for students: return their RSVPs
    const sql = `
      SELECT
        e.event_id,
        e.title,
        e.description,
        e.event_date,
        e.venue,
        e.max_seats,
        e.created_by,
        e.created_at,
        u.name AS creator_name,
        u.department AS department,
        COUNT(DISTINCT r_all.rsvp_id) AS registered_count,
        (COUNT(DISTINCT r_all.rsvp_id) >= e.max_seats) AS is_full,
        1 AS user_has_rsvped,
        r.rsvp_id AS user_rsvp_id,
        r.created_at AS rsvp_time
      FROM rsvps r
      JOIN events e ON e.event_id = r.event_id
      JOIN users u ON u.user_id = e.created_by
      LEFT JOIN rsvps r_all ON r_all.event_id = e.event_id
      WHERE r.user_id = ?
      GROUP BY r.rsvp_id, e.event_id
      ORDER BY e.event_date ASC
    `;

    const [rows] = await db.query(sql, [user_id]);
    const formatted = rows.map((row) => ({
      ...row,
      is_full: Boolean(row.is_full),
      user_has_rsvped: true,
    }));

    res.json({ count: formatted.length, events: formatted });
  } catch (err) {
    next(err);
  }
});

// ------------------------------------------------------------------
// GET /api/events/:id
// Returns one event's full details
// ------------------------------------------------------------------
router.get("/:id", optionalAuth, async (req, res, next) => {
  try {
    const eventId = parseInt(req.params.id, 10);
    if (isNaN(eventId)) {
      return res.status(400).json({ error: "Invalid event id" });
    }

    const userId = req.user ? req.user.user_id : null;
    const params = userId ? [userId, eventId] : [eventId];

    const sql = `
      SELECT
        e.event_id,
        e.title,
        e.description,
        e.event_date,
        e.venue,
        e.max_seats,
        e.created_by,
        e.created_at,
        u.name AS creator_name,
        u.department AS department,
        COUNT(DISTINCT r.rsvp_id) AS registered_count,
        (COUNT(DISTINCT r.rsvp_id) >= e.max_seats) AS is_full
        ${
          userId
            ? ", (COUNT(DISTINCT r_user.rsvp_id) > 0) AS user_has_rsvped, MAX(r_user.rsvp_id) AS user_rsvp_id"
            : ", 0 AS user_has_rsvped, NULL AS user_rsvp_id"
        }
      FROM events e
      JOIN users u ON u.user_id = e.created_by
      LEFT JOIN rsvps r ON r.event_id = e.event_id
      ${
        userId
          ? "LEFT JOIN rsvps r_user ON r_user.event_id = e.event_id AND r_user.user_id = ?"
          : ""
      }
      WHERE e.event_id = ?
      GROUP BY e.event_id
    `;

    const [rows] = await db.query(sql, params);

    if (rows.length === 0) {
      return res.status(404).json({ error: "Event not found" });
    }

    const event = {
      ...rows[0],
      is_full: Boolean(rows[0].is_full),
      user_has_rsvped: Boolean(rows[0].user_has_rsvped),
    };

    res.json(event);
  } catch (err) {
    next(err);
  }
});

// ------------------------------------------------------------------
// POST /api/events/:id/rsvp
// One-Click Reservation for authenticated students
// ------------------------------------------------------------------
router.post(
  "/:id/rsvp",
  requireAuth,
  authorizeRoleMiddleware("student"),
  async (req, res, next) => {
    try {
      const eventId = parseInt(req.params.id, 10);
      if (isNaN(eventId)) {
        return res.status(400).json({ error: "Invalid event id" });
      }

      // Check event existence and seat ceiling
      const [eventRows] = await db.query(
        "SELECT event_id, title, max_seats FROM events WHERE event_id = ?",
        [eventId],
      );

      if (eventRows.length === 0) {
        return res.status(404).json({ error: "Event not found" });
      }

      const maxSeats = Number(eventRows[0].max_seats);

      // Check current registration count
      const [countRows] = await db.query(
        "SELECT COUNT(*) AS registered_count FROM rsvps WHERE event_id = ?",
        [eventId],
      );

      const registeredCount = Number(countRows[0].registered_count || 0);

      if (!canReserveSeat(registeredCount, maxSeats)) {
        return res
          .status(409)
          .json({ error: "Event is already full. No seats remaining." });
      }

      // Check duplicate
      const [existing] = await db.query(
        "SELECT rsvp_id FROM rsvps WHERE event_id = ? AND user_id = ?",
        [eventId, req.user.user_id],
      );

      if (existing.length > 0) {
        return res
          .status(409)
          .json({ error: "You already RSVP'd to this event." });
      }

      const [result] = await db.query(
        "INSERT INTO rsvps (event_id, user_id) VALUES (?, ?)",
        [eventId, req.user.user_id],
      );

      res.status(201).json({
        rsvpId: result.insertId,
        eventId,
        userId: req.user.user_id,
        registeredCount: registeredCount + 1,
        maxSeats,
        message: "RSVP confirmed! Your seat is reserved.",
      });
    } catch (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res
          .status(409)
          .json({ error: "You already RSVP'd to this event." });
      }
      next(err);
    }
  },
);

// ------------------------------------------------------------------
// DELETE /api/events/:id/rsvp
// Allows students to cancel their reservation and release the seat
// ------------------------------------------------------------------
router.delete("/:id/rsvp", requireAuth, async (req, res, next) => {
  try {
    const eventId = parseInt(req.params.id, 10);
    if (isNaN(eventId)) {
      return res.status(400).json({ error: "Invalid event id" });
    }

    const [result] = await db.query(
      "DELETE FROM rsvps WHERE event_id = ? AND user_id = ?",
      [eventId, req.user.user_id],
    );

    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ error: "No active RSVP reservation found for this event." });
    }

    res.json({
      eventId,
      userId: req.user.user_id,
      message: "RSVP cancelled successfully. Your seat has been released.",
    });
  } catch (err) {
    next(err);
  }
});

// ------------------------------------------------------------------
// GET /api/events/:id/roster
// Live Organizer Roster: Real-time, printable attendee matrix for CRs
// ------------------------------------------------------------------
router.get(
  "/:id/roster",
  requireAuth,
  authorizeRoleMiddleware("cr"),
  async (req, res, next) => {
    try {
      const eventId = parseInt(req.params.id, 10);
      if (isNaN(eventId)) {
        return res.status(400).json({ error: "Invalid event id" });
      }

      const [eventRows] = await db.query(
        `SELECT
          e.event_id,
          e.title,
          e.description,
          e.event_date,
          e.venue,
          e.max_seats,
          e.created_at,
          e.created_by,
          u.name AS creator_name,
          u.department AS creator_department
         FROM events e
         JOIN users u ON u.user_id = e.created_by
         WHERE e.event_id = ?`,
        [eventId],
      );

      if (eventRows.length === 0) {
        return res.status(404).json({ error: "Event not found" });
      }

      const [attendees] = await db.query(
        `SELECT
          u.user_id,
          u.name,
          u.campus_id,
          u.department,
          u.email,
          r.rsvp_id,
          r.created_at AS rsvp_time
         FROM rsvps r
         JOIN users u ON u.user_id = r.user_id
         WHERE r.event_id = ?
         ORDER BY r.created_at ASC`,
        [eventId],
      );

      res.json({
        event: {
          ...eventRows[0],
          attendee_count: attendees.length,
          available_seats: Math.max(
            0,
            eventRows[0].max_seats - attendees.length,
          ),
          is_full: attendees.length >= eventRows[0].max_seats,
        },
        attendees,
      });
    } catch (err) {
      next(err);
    }
  },
);

// ------------------------------------------------------------------
// POST /api/events
// CR publication endpoint
// ------------------------------------------------------------------
router.post(
  "/",
  requireAuth,
  authorizeRoleMiddleware("cr"),
  async (req, res, next) => {
    try {
      const error = validateEvent(req.body);
      if (error) {
        return res.status(400).json({ error });
      }

      const { title, description, event_date, venue, max_seats } = req.body;
      const creatorId = req.user.user_id;

      const sql = `
        INSERT INTO events (title, description, event_date, venue, max_seats, created_by)
        VALUES (?, ?, ?, ?, ?, ?)
      `;

      const [result] = await db.query(sql, [
        String(title).trim(),
        String(description).trim(),
        event_date,
        String(venue).trim(),
        parseInt(max_seats, 10),
        creatorId,
      ]);

      res.status(201).json({
        eventId: result.insertId,
        message: "Event published successfully",
      });
    } catch (err) {
      next(err);
    }
  },
);

// ------------------------------------------------------------------
// PUT /api/events/:id
// CR event edit endpoint
// ------------------------------------------------------------------
router.put(
  "/:id",
  requireAuth,
  authorizeRoleMiddleware("cr"),
  async (req, res, next) => {
    try {
      const eventId = parseInt(req.params.id, 10);
      if (isNaN(eventId)) {
        return res.status(400).json({ error: "Invalid event id" });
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
        String(title).trim(),
        String(description).trim(),
        event_date,
        String(venue).trim(),
        parseInt(max_seats, 10),
        eventId,
      ]);

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Event not found" });
      }

      res.json({ eventId, message: "Event updated successfully" });
    } catch (err) {
      next(err);
    }
  },
);

// ------------------------------------------------------------------
// DELETE /api/events/:id
// CR event deletion endpoint
// ------------------------------------------------------------------
router.delete(
  "/:id",
  requireAuth,
  authorizeRoleMiddleware("cr"),
  async (req, res, next) => {
    try {
      const eventId = parseInt(req.params.id, 10);
      if (isNaN(eventId)) {
        return res.status(400).json({ error: "Invalid event id" });
      }

      const [result] = await db.query("DELETE FROM events WHERE event_id = ?", [
        eventId,
      ]);

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Event not found" });
      }

      res.status(200).json({ message: "Event deleted successfully" });
    } catch (err) {
      next(err);
    }
  },
);

module.exports = router;
module.exports.validateEvent = validateEvent;
module.exports.validateRsvpRequest = validateRsvpRequest;
module.exports.canReserveSeat = canReserveSeat;
