# EventArc

> A centralized, decoupled campus event discovery & RSVP portal.

![Course](https://img.shields.io/badge/Course-DBMS_Lab-0F172A?style=for-the-badge)
![Architecture](https://img.shields.io/badge/Architecture-Client--Server-1E40AF?style=for-the-badge)
![Database](https://img.shields.io/badge/Database-MySQL-00758F?style=for-the-badge)

---

## Problem Statement

University club workshops, departmental seminars, and student gatherings are announced through fragmented social media group chats. This creates:

1. **No centralized discovery** — students miss events buried in chat threads.
2. **Blind headcount planning** — organizers cannot track expected attendance.
3. **Venue overcrowding** — no capacity enforcement, leading to safety issues.
4. **High no-show rates** — anonymous RSVPs lack accountability.

**EventArc** replaces chaotic chat threads with a structured, database-driven portal.

---

## Architecture

The project strictly separates frontend rendering from backend persistence:

```text
[ Catalog Entity ] + [ Actor Entity ] = [ Transaction Entity ]
 (Events Directory)   (Student Profiles)    (RSVP Reservations)
```

### Core Modules

#### A. Event Catalog & Publication
- **Dynamic Event Creation** — Authorized Class Representatives (CRs) publish events with title, description, timestamp, and venue.
- **Hard Capacity Ceilings** — Organizers set `max_seats`; the system tracks registrations and auto-disables RSVP when full.
- **Chronological Feed** — Public feed filtered by date and department.

#### B. Student Identity & Role Security
- **Institutional Mapping** — Accounts require university credentials: 11-digit Campus ID and `@nub.ac.bd` email.
- **Middleware Privilege Isolation** — Express.js middleware (`authorizeRole('cr')`) protects restricted endpoints.

#### C. Transactional RSVP & Roster Verification
- **One-Click Reservation** — Authenticated students reserve a seat instantly.
- **Live Organizer Roster** — Real-time, printable attendee matrix with names, IDs, and departments.

---

## Tech Stack

| Layer            | Technology                        | Purpose                                    |
| ---------------- | --------------------------------- | ------------------------------------------ |
| Frontend View    | HTML5 + Tailwind CSS              | Semantic layout & responsive UI            |
| Client Scripting | Vanilla ES6 (Fetch API)           | Async REST calls & DOM manipulation        |
| Backend Server   | Node.js + Express.js              | RESTful JSON API & business logic          |
| Data Engine      | MySQL (via `mysql2`)              | Relational persistence & engine constraints |
| Security Layer   | `dotenv` (.env)                   | Local isolation of DB credentials from Git |

---

## Database Schema

### `events`
| Column       | Type         | Constraints                |
| ------------ | ------------ | -------------------------- |
| event_id     | INT          | PRIMARY KEY, AUTO_INCREMENT |
| title        | VARCHAR(255) | NOT NULL                   |
| description  | TEXT         | NOT NULL                   |
| event_date   | DATETIME     | NOT NULL                   |
| venue        | VARCHAR(255) | NOT NULL                   |
| max_seats    | INT          | NOT NULL                   |
| created_by   | INT          | FOREIGN KEY → users        |
| created_at   | TIMESTAMP    | DEFAULT CURRENT_TIMESTAMP  |

### `users`
| Column       | Type         | Constraints                |
| ------------ | ------------ | -------------------------- |
| user_id      | INT          | PRIMARY KEY, AUTO_INCREMENT |
| campus_id    | VARCHAR(11)  | UNIQUE, NOT NULL           |
| email        | VARCHAR(255) | UNIQUE, NOT NULL           |
| name         | VARCHAR(255) | NOT NULL                   |
| department   | VARCHAR(100) | NOT NULL                   |
| role         | ENUM('student', 'cr') | DEFAULT 'student'    |
| password_hash| VARCHAR(255) | NOT NULL                   |

### `rsvps`
| Column       | Type         | Constraints                |
| ------------ | ------------ | -------------------------- |
| rsvp_id      | INT          | PRIMARY KEY, AUTO_INCREMENT |
| event_id     | INT          | FOREIGN KEY → events       |
| user_id      | INT          | FOREIGN KEY → users        |
| created_at   | TIMESTAMP    | DEFAULT CURRENT_TIMESTAMP  |

---

## Getting Started

### Prerequisites
- Node.js
- MySQL

### Setup

```bash
# 1. Clone the repository
git clone https://github.com/your-org/event-arc.git
cd event-arc

# 2. Install backend dependencies
npm install

# 3. Configure environment variables
# Create a .env file in the root directory:
cat > .env << EOF
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=eventarc_db
EOF

# 4. Initialize the database
mysql -u root -p < sql/schema.sql

# 5. Start the server
npm start
```

---

## Team

**Institution:** Northern University of Bangladesh  
**Department:** Computer Science & Engineering (CSE)  
**Course:** Database Management System Lab — 2025  

| Name         | Student ID      |
| ------------ | --------------- |
| Naimur Reza  | 42250303007     |
| Ragib Shariar| 42250303011     |
