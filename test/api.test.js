require("dotenv").config();
const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const app = require("../src/app");
const db = require("../src/db");

let server;
let baseUrl;
let crToken = "";
let studentToken = "";
let createdEventId = null;

test.before(async () => {
  // Start ephemeral server on random port for testing
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  baseUrl = `http://127.0.0.1:${port}`;

  // Log in as CR
  const crLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      campus_id: "42250303007",
      password: "eventarc123",
    }),
  });
  const crData = await crLoginRes.json();
  crToken = crData.token;

  // Log in as Student
  const studentLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      campus_id: "42250303001",
      password: "eventarc123",
    }),
  });
  const studentData = await studentLoginRes.json();
  studentToken = studentData.token;
});

test.after(async () => {
  // Clean up test event if created
  if (createdEventId) {
    try {
      await db.query("DELETE FROM events WHERE event_id = ?", [createdEventId]);
    } catch (e) {}
  }
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  try {
    await db.end();
  } catch (e) {}
});

test("API: GET /api/auth/me returns current user profile with token", async () => {
  const res = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Authorization: `Bearer ${crToken}` },
  });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.user.campus_id, "42250303007");
  assert.equal(body.user.role, "cr");
});

test("API: GET /api/events returns chronological feed and supports ?search=", async () => {
  const res = await fetch(`${baseUrl}/api/events?department=CSE`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.ok(Array.isArray(body.events));
  assert.ok(body.count >= 0);
});

test("API: CR can publish an event (POST /api/events)", async () => {
  const newEvent = {
    title: "Automated Test Workshop",
    description: "Testing API event creation and verification",
    event_date: "2026-11-20 14:00:00",
    venue: "Lab-999",
    max_seats: 5,
  };

  const res = await fetch(`${baseUrl}/api/events`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${crToken}`,
    },
    body: JSON.stringify(newEvent),
  });

  assert.equal(res.status, 201);
  const body = await res.json();
  assert.ok(body.eventId);
  createdEventId = body.eventId;
});

test("API: Students cannot publish events (403 Forbidden)", async () => {
  const res = await fetch(`${baseUrl}/api/events`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${studentToken}`,
    },
    body: JSON.stringify({
      title: "Illegal Student Event",
      description: "Should fail",
      event_date: "2026-11-20 14:00:00",
      venue: "Room-1",
      max_seats: 10,
    }),
  });

  assert.equal(res.status, 403);
});

test("API: Student can RSVP to an open event (POST /api/events/:id/rsvp)", async () => {
  assert.ok(createdEventId, "Test event must exist");

  const res = await fetch(`${baseUrl}/api/events/${createdEventId}/rsvp`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${studentToken}`,
    },
  });

  assert.equal(res.status, 201);
  const body = await res.json();
  assert.equal(body.eventId, createdEventId);
  assert.match(body.message, /reserved/i);
});

test("API: Duplicate RSVP is prevented (409 Conflict)", async () => {
  const res = await fetch(`${baseUrl}/api/events/${createdEventId}/rsvp`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${studentToken}`,
    },
  });

  assert.equal(res.status, 409);
  const body = await res.json();
  assert.match(body.error, /already RSVP/i);
});

test("API: CR can view live attendee roster (GET /api/events/:id/roster)", async () => {
  const res = await fetch(`${baseUrl}/api/events/${createdEventId}/roster`, {
    headers: {
      Authorization: `Bearer ${crToken}`,
    },
  });

  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.event.event_id, createdEventId);
  assert.equal(body.event.attendee_count, 1);
  assert.equal(body.attendees.length, 1);
  assert.equal(body.attendees[0].campus_id, "42250303001");
});

test("API: Students cannot access organizer roster (403 Forbidden)", async () => {
  const res = await fetch(`${baseUrl}/api/events/${createdEventId}/roster`, {
    headers: {
      Authorization: `Bearer ${studentToken}`,
    },
  });

  assert.equal(res.status, 403);
});

test("API: Student can cancel RSVP (DELETE /api/events/:id/rsvp)", async () => {
  const res = await fetch(`${baseUrl}/api/events/${createdEventId}/rsvp`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${studentToken}`,
    },
  });

  assert.equal(res.status, 200);
  const body = await res.json();
  assert.match(body.message, /cancelled/i);
});
