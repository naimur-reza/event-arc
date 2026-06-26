# EventArc

> **A Centralized, Decoupled Campus Event & RSVP Portal**

![Course](https://img.shields.io/badge/Course-DBMS_Lab-0F172A?style=for-the-badge)
![Architecture](https://img.shields.io/badge/Architecture-Client--Server-1E40AF?style=for-the-badge)
![Database](https://img.shields.io/badge/Database-MySQL-00758F?style=for-the-badge)

## 📌 Executive Motivation & Problem Statement

University club workshops, departmental seminars, and student gatherings are routinely announced through fragmented social media group chats. This informal practice creates severe administrative friction: 

1. **Zero Centralized Discovery:** Students miss important academic events buried in busy chat threads.
2. **Blind Headcount Planning:** Organizers have no reliable way to track expected attendance prior to the event.
3. **Venue Overcrowding:** Chat polls cannot enforce physical room capacities, leading to fire-safety issues and turned-away students.
4. **Lack of Accountability:** Anonymous chat RSVPs result in high "no-show" rates and duplicate booking attempts.

**EventArc** resolves this by replacing chaotic chat threads with a structured, database-driven portal built on a strict **decoupled client-server architecture**.

---

## 🏛️ System Architecture

The project strictly isolates user interface rendering from backend data persistence:

```text
 [ Catalog Entity ]   +   [ Actor Entity ]   =   [ Transaction Entity ]
 (Events Directory)   -> (Student Profiles)  ->   (RSVP Reservations)"# event-arc" 
