-- ============================================================
-- EventArc Sample Data (Module 1)
-- ============================================================
-- Adds a handful of users and events so the feed endpoints can
-- be tested right away. Run AFTER schema.sql:
--   mysql -u root -p < sql/seed.sql
-- ============================================================

USE eventarc_db;

-- ------------------------------------------------------------
-- Sample users (2 CRs who publish events, 2 students).
-- password_hash is a placeholder ("module-2") until auth lands.
-- ------------------------------------------------------------
INSERT INTO users (campus_id, email, name, department, role, password_hash) VALUES
('42250303007', 'naimur@nub.ac.bd',  'Naimur Reza',   'CSE', 'cr', 'module-2-placeholder'),
('42250303011', 'ragib@nub.ac.bd',   'Ragib Shariar', 'CSE', 'cr', 'module-2-placeholder'),
('42250303001', 'tahsin@nub.ac.bd',  'Tahsin Ahmed',  'CSE', 'student', 'module-2-placeholder'),
('41123100234', 'nusrat@nub.ac.bd',  'Nusrat Jahan',  'BBA', 'student', 'module-2-placeholder');

-- ------------------------------------------------------------
-- Sample events across a few departments and dates so that the
-- chronological feed and the ?department= filter both show
-- something interesting. id 1 (CSE) and id 2 (CR) are the
-- creator user_ids inserted above.
-- ------------------------------------------------------------
INSERT INTO events (title, description, event_date, venue, max_seats, created_by) VALUES
('CSE Modern AI Seminar',        'Guest lecture on large language models and their campus applications.',          '2026-09-05 10:00:00', 'Auditorium-201', 100, 1),
('Programming Contest Workshop', 'Hands-on competitive programming practice session for beginners.',              '2026-09-02 15:00:00', 'Lab-404',         40, 2),
('BBA Startup Pitch Night',      'Students pitch small business ideas to alumni judges.',                        '2026-09-10 18:00:00', 'Seminar-Hall-1',   60, 2),
('CSE Project Expo',             'Final-year project showcase open to all departments.',                          '2026-09-18 11:00:00', 'Ground-Floor-Main', 200, 1),
('Library Study Jam',            'A quiet weekend group-study session with free coffee.',                          '2026-09-26 14:00:00', 'Library-2F',       30, 2);