-- ============================================================
-- EventArc Sample Seed Data with Users, Events & Booked RSVPs
-- ============================================================
-- Populates:
--   1. Demo Users (CRs and Students from CSE, BBA, EEE, ENGLISH)
--   2. Campus Events with varying seat capacity ceilings
--   3. Transactional RSVPs (Partially Booked & FULLY BOOKED events)
--
-- Demo password for all users: eventarc123
-- ============================================================

-- ------------------------------------------------------------
-- 1. Insert Demo Users
-- ------------------------------------------------------------
INSERT INTO users (campus_id, email, name, department, role, password_hash) VALUES
('42250303007', 'naimur@nub.ac.bd',  'Naimur Reza',     'CSE',     'cr',      '$2b$10$EWv52YBspWuotbZ1uV8fV.nkO7wZr5NU2w/D9lt7hWlvDcqVc37qi'),
('42250303011', 'ragib@nub.ac.bd',   'Ragib Shariar',   'CSE',     'cr',      '$2b$10$EWv52YBspWuotbZ1uV8fV.nkO7wZr5NU2w/D9lt7hWlvDcqVc37qi'),
('42250303001', 'tahsin@nub.ac.bd',  'Tahsin Ahmed',    'CSE',     'student', '$2b$10$EWv52YBspWuotbZ1uV8fV.nkO7wZr5NU2w/D9lt7hWlvDcqVc37qi'),
('41123100234', 'nusrat@nub.ac.bd',  'Nusrat Jahan',    'BBA',     'student', '$2b$10$EWv52YBspWuotbZ1uV8fV.nkO7wZr5NU2w/D9lt7hWlvDcqVc37qi'),
('42250303015', 'arman@nub.ac.bd',   'Arman Hossain',   'CSE',     'student', '$2b$10$EWv52YBspWuotbZ1uV8fV.nkO7wZr5NU2w/D9lt7hWlvDcqVc37qi'),
('42250303022', 'samiha@nub.ac.bd',  'Samiha Islam',    'CSE',     'student', '$2b$10$EWv52YBspWuotbZ1uV8fV.nkO7wZr5NU2w/D9lt7hWlvDcqVc37qi'),
('41123100250', 'tanvir@nub.ac.bd',  'Tanvir Hasan',    'BBA',     'student', '$2b$10$EWv52YBspWuotbZ1uV8fV.nkO7wZr5NU2w/D9lt7hWlvDcqVc37qi'),
('43321100101', 'mahmud@nub.ac.bd',  'Mahmudul Hasan',  'EEE',     'student', '$2b$10$EWv52YBspWuotbZ1uV8fV.nkO7wZr5NU2w/D9lt7hWlvDcqVc37qi'),
('43321100108', 'fariha@nub.ac.bd',  'Fariha Anjum',    'EEE',     'student', '$2b$10$EWv52YBspWuotbZ1uV8fV.nkO7wZr5NU2w/D9lt7hWlvDcqVc37qi'),
('44422100055', 'shakil@nub.ac.bd',  'Shakil Ahmed',    'ENGLISH', 'student', '$2b$10$EWv52YBspWuotbZ1uV8fV.nkO7wZr5NU2w/D9lt7hWlvDcqVc37qi'),
('42250303088', 'anika@nub.ac.bd',   'Anika Tabassum',  'CSE',     'student', '$2b$10$EWv52YBspWuotbZ1uV8fV.nkO7wZr5NU2w/D9lt7hWlvDcqVc37qi'),
('42250303099', 'sakib@nub.ac.bd',   'Sakib Al Hasan',  'CSE',     'student', '$2b$10$EWv52YBspWuotbZ1uV8fV.nkO7wZr5NU2w/D9lt7hWlvDcqVc37qi')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- ------------------------------------------------------------
-- 2. Insert Sample Events
-- ------------------------------------------------------------
INSERT INTO events (event_id, title, description, event_date, venue, max_seats, created_by) VALUES
(1, 'CSE Modern AI & LLM Seminar',         'Guest lecture on Large Language Models, agentic workflows, and campus applications.',                 '2026-09-15 10:00:00', 'Auditorium-201',   50, 1),
(2, 'Competitive Programming Bootcamp',     'Hands-on algorithmic problem solving and contest prep for national hackathons.',                     '2026-09-08 15:00:00', 'Lab-404',            8, 2),
(3, 'BBA Startup Pitch Night 2026',         'Student entrepreneurs pitch sustainable tech and business ideas to alumni venture judges.',           '2026-09-20 18:00:00', 'Seminar-Hall-1',    35, 2),
(4, 'NUB Tech Fest & Project Expo',         'University-wide showcase of capstone engineering projects, IoT prototypes, and software demos.',     '2026-09-25 11:00:00', 'Ground-Floor-Main', 80, 1),
(5, 'Weekend Library Study Jam & Coffee',   'Intensive weekend quiet study session with complimentary high-speed WiFi and coffee.',                '2026-09-12 14:00:00', 'Library-2F',         5, 2),
(6, 'EEE IoT & Embedded Systems Hands-on',  'Practical workshop on ESP32 microcontrollers, sensor interfacing, and cloud telemetry.',             '2026-09-28 14:30:00', 'Hardware-Lab-3',    25, 1)
ON DUPLICATE KEY UPDATE title=VALUES(title), description=VALUES(description), event_date=VALUES(event_date), venue=VALUES(venue), max_seats=VALUES(max_seats);

-- ------------------------------------------------------------
-- 3. Insert Booked Seat RSVPs (Mapped cleanly by campus_id)
-- ------------------------------------------------------------
-- Event 1: CSE Modern AI Seminar (50 seats, 6 booked)
INSERT IGNORE INTO rsvps (event_id, user_id)
SELECT 1, user_id FROM users WHERE campus_id IN ('42250303001', '41123100234', '42250303015', '42250303022', '43321100101', '42250303088');

-- Event 2: Competitive Programming Bootcamp (8 seats, 8 booked -> 100% FULL)
INSERT IGNORE INTO rsvps (event_id, user_id)
SELECT 2, user_id FROM users WHERE campus_id IN ('42250303001', '42250303015', '42250303022', '43321100101', '43321100108', '44422100055', '42250303088', '42250303099');

-- Event 3: BBA Startup Pitch Night (35 seats, 4 booked)
INSERT IGNORE INTO rsvps (event_id, user_id)
SELECT 3, user_id FROM users WHERE campus_id IN ('41123100234', '41123100250', '44422100055', '42250303088');

-- Event 4: NUB Tech Fest & Project Expo (80 seats, 8 booked)
INSERT IGNORE INTO rsvps (event_id, user_id)
SELECT 4, user_id FROM users WHERE campus_id IN ('42250303001', '41123100234', '42250303015', '42250303022', '41123100250', '43321100101', '43321100108', '42250303099');

-- Event 5: Weekend Library Study Jam (5 seats, 5 booked -> 100% FULL)
INSERT IGNORE INTO rsvps (event_id, user_id)
SELECT 5, user_id FROM users WHERE campus_id IN ('42250303001', '41123100234', '41123100250', '44422100055', '42250303088');

-- Event 6: EEE IoT Workshop (25 seats, 3 booked)
INSERT IGNORE INTO rsvps (event_id, user_id)
SELECT 6, user_id FROM users WHERE campus_id IN ('42250303015', '43321100101', '43321100108');