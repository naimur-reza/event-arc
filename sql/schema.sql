-- ============================================================
-- EventArc Database Schema  (Module 1: Event Catalog module)
-- ============================================================
-- This file creates ALL tables from the project README, even
-- though Module 1 only *uses* the `events` table (and `users`
-- as the event creator). Later modules (Role Security, RSVP)
-- will reuse the same schema.
--
-- HOW TO RUN:
--   mysql -u root -p < sql/schema.sql
-- ============================================================

-- Create the database once (ignore the error if it already exists).
CREATE DATABASE IF NOT EXISTS eventarc_db;
USE eventarc_db;

-- ------------------------------------------------------------
-- DROP tables first so the script can be re-run safely.
-- Drop in REVERSE dependency order: rsvps depends on events &
-- users, and events depends on users, so children die first.
-- ------------------------------------------------------------
DROP TABLE IF EXISTS rsvps;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS users;

-- ------------------------------------------------------------
-- Table: users
-- A student (or Class Representative) account. Department is
-- stored directly on the user so the event feed can filter by
-- department without a separate 'departments' table.
-- ------------------------------------------------------------
CREATE TABLE users (
    user_id       INT AUTO_INCREMENT PRIMARY KEY,
    campus_id     VARCHAR(11)  NOT NULL UNIQUE, -- 11-digit campus ID
    email         VARCHAR(255) NOT NULL UNIQUE, -- @nub.ac.bd email
    name          VARCHAR(255) NOT NULL,
    department    VARCHAR(100) NOT NULL,
    role          ENUM('student', 'cr') NOT NULL DEFAULT 'student',
    password_hash VARCHAR(255) NOT NULL         -- filled in by Module 2
) ENGINE = InnoDB;

-- ------------------------------------------------------------
-- Table: events
-- The Event Catalog. `created_by` points at the CR (or any
-- user) who published the event. `max_seats` is the hard
-- capacity ceiling described in Module A.
-- ------------------------------------------------------------
CREATE TABLE events (
    event_id    INT AUTO_INCREMENT PRIMARY KEY,
    title       VARCHAR(255) NOT NULL,
    description TEXT         NOT NULL,
    event_date  DATETIME     NOT NULL,
    venue       VARCHAR(255) NOT NULL,
    max_seats   INT          NOT NULL,
    created_by  INT          NOT NULL,
    created_at  TIMESTAMP               DEFAULT CURRENT_TIMESTAMP,

    -- A seat capacity below 1 makes no sense.
    CONSTRAINT chk_max_seats_positive CHECK (max_seats >= 1),

    -- Every event must belong to a real user.
    CONSTRAINT fk_events_created_by
        FOREIGN KEY (created_by) REFERENCES users (user_id)
        ON DELETE RESTRICT,   -- you cannot delete a user who owns events

    -- Speed up the chronological feed and the "by creator" lookup.
    INDEX idx_events_event_date (event_date),
    INDEX idx_events_created_by (created_by)
) ENGINE = InnoDB;

-- ------------------------------------------------------------
-- Table: rsvps
-- One row = one student reserving one seat. Created now so the
-- event feed can count registrations; the RSVP endpoint itself
-- is built in Module 3.
-- ------------------------------------------------------------
CREATE TABLE rsvps (
    rsvp_id    INT AUTO_INCREMENT PRIMARY KEY,
    event_id   INT NOT NULL,
    user_id    INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_rsvps_event
        FOREIGN KEY (event_id) REFERENCES events (event_id)
        ON DELETE CASCADE,   -- deleting an event removes its RSVPs

    CONSTRAINT fk_rsvps_user
        FOREIGN KEY (user_id) REFERENCES users (user_id)
        ON DELETE CASCADE,

    -- A student cannot double-book the same event.
    CONSTRAINT uq_rsvps_event_user UNIQUE (event_id, user_id)
) ENGINE = InnoDB;