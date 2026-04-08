# ORBYA (HostelOS)
## End-to-End Hostel Management Platform

**Product Requirements Document | v1.0 | April 2026**

- **Status:** Draft
- **Version:** 1.0
- **Date:** April 2026
- **Authors:** Founding Technical Team
- **Stakeholders:** Engineering, Design, Product, Business

---

## 1. Product Overview

HostelOS is an end-to-end hostel management platform that connects residents with verified hostel operators to manage room allocation, rent payments, meal plans, and issue resolution — all within a single system.

Unlike fragmented systems (manual registers, spreadsheets, WhatsApp coordination), HostelOS provides a unified platform for managing hostel operations digitally.

- **Target Market:** India-first (INR pricing, ID/KYC verification, digital payments)
- **Platform:** Web only (v1) — Next.js 15
- **User Types:** Residents, Hostel Managers, Admin

---

## 2. Problem Statement

### For Residents:
1. Manual room booking processes
2. Offline or untracked rent payments
3. No structured complaint or request system
4. Lack of visibility into fees and services
5. Poor communication with hostel management

### For Hostel Managers:
- Dependence on Excel, registers, WhatsApp
- No centralized system for occupancy tracking
- Difficulty managing payments and dues
- No streamlined complaint resolution system

---

## 3. Goals & Success Metrics

### 3.1 Product Goals

- Digitize hostel operations end-to-end
- Enable residents to book rooms and manage stays
- Provide managers with operational dashboards
- Establish trust via resident verification

### 3.2 Success Metrics

| Metric | Target (3 months) |
|------|----------------|
| Hostels onboarded | 20+ |
| Rooms listed | 500+ |
| Resident signups | 1,000+ |
| Active bookings | 300+ |
| Rent payment success rate | > 70% |
| Complaint resolution time | < 24 hrs |

---

## 4. User Personas

### Resident
- Student / working professional
- Pain: Manual systems, lack of transparency
- Goal: Easy booking, payments, and issue tracking

### Hostel Manager
- Hostel owner / operator
- Pain: Operational inefficiencies
- Goal: Manage rooms, payments, and residents efficiently

### Admin
- Internal team
- Goal: Platform monitoring and approvals

---

## 5. Scope

### 5.1 In Scope (v1)

- Resident registration and profiles
- Manager onboarding with KYC
- Room listing and availability management
- Room booking flow with payments
- Resident dashboard (stay, payments, complaints)
- Manager dashboard (rooms, residents, revenue)
- Admin panel
- AI assistant for room recommendations
- File uploads (ID proofs, documents)

### 5.2 Out of Scope

- Mobile apps
- Real-time chat
- IoT integrations (smart locks, etc.)
- Multi-currency support
- Loyalty/rewards system

---

## 6. Tech Stack

*(Unchanged — same as original)*

| Layer | Technology | Reason |
|------|----------|-------|
| Framework | Next.js 15 | Full-stack SSR |
| Language | TypeScript | Type safety |
| Auth | Better-auth | Role-based |
| Database | Convex | Serverless |
| Styling | Tailwind + Shadcn | Fast UI |
| Forms | RHF + Zod | Validation |
| Storage | Convex Storage | Built-in |
| Payments | Polar | Clean API |
| AI | Groq + Vercel SDK | Fast inference |
| Email | Resend | Dev-friendly |
| Search | Convex | Enough for v1 |
| Hosting | Vercel | Zero-config |
| Monitoring | Sentry + PostHog | Analytics |

---

## 7. System Architecture

### 7.1 Repo Structure
app/web → resident platform
app/supplier → hostel manager portal
packages/ui → shared UI
packages/types → shared types
packages/utils → utilities
convex/ → backend

---

### 7.2 Core Schema

| Table | Key Fields |
|------|-----------|
| users | role (resident / manager / admin), email, phone |
| managers | KYC, hostel details |
| rooms | hostelId, type, capacity, price, amenities |
| bookings | residentId, roomId, status, payment |
| complaints | residentId, issue, status |
| kyc_documents | storage refs |

---

## 8. Features

### 8.1 Authentication
- Email + password
- Google OAuth (residents)
- Role-based routing

---

### 8.2 Resident Registration
- Basic info + email verification
- Redirect → `/rooms`

---

### 8.3 Manager KYC Flow

1. Personal Details
2. Hostel Details
3. Document Upload
4. Bank Details
5. Review
6. Pending Approval

---

### 8.4 Rooms Listing Page

- Grid of rooms
- Filters:
  - Price
  - Room type (single / double / dorm)
  - Amenities
- Search by hostel/location
- Responsive layout

---

### 8.5 Room Detail Page

- Image gallery
- Room details (capacity, amenities, rent)
- Hostel info
- Rules & policies
- Reviews
- Booking CTA (select dates, occupancy)

---

### 8.6 Booking Flow

1. Select Room
2. Review stay details
3. Payment (rent + deposit)
4. Confirmation

---

### 8.7 Resident Dashboard

- Current Stay
- Payment history
- Complaints / requests
- Profile

---

### 8.8 Manager Dashboard

- Occupancy stats
- Room management (CRUD)
- Resident list
- Payment tracking
- Complaint management

---

### 8.9 Admin Panel

- Manager approvals (KYC)
- User management
- Room moderation
- Complaint escalation

---

### 8.10 AI Assistant

- Chat widget
- Queries like:
  - "Find a single room under ₹8,000 near college"
- Returns room recommendations

---

## 9. Page Map

### Public

| Route | Page |
|------|------|
| / | Landing |
| /login | Login |
| /register | Role select |

---

### Resident

| Route | Page |
|------|------|
| /rooms | Browse rooms |
| /room/[id] | Room details |
| /checkout/[id] | Booking |
| /dashboard | Stay + payments |

---

### Manager

| Route | Page |
|------|------|
| /manager | Dashboard |
| /manager/rooms | Room management |
| /manager/bookings | Residents |
| /manager/revenue | Earnings |

---

### Admin

| Route | Page |
|------|------|
| /admin | Overview |
| /admin/managers | KYC |
| /admin/users | Users |

---

## 10. Non-Functional Requirements

| Requirement | Target |
|------------|--------|
| Page load | < 2s |
| Search | < 500ms |
| AI response | < 300ms |
| Uptime | 99.5% |
| Upload limit | 5MB/file |

---

## 11. Build Order

| Phase | Description | Time |
|------|------------|------|
| 1 | Setup | 2–3 days |
| 2 | Auth | 3–4 days |
| 3 | Room browsing | 3–4 days |
| 4 | Booking | 3–4 days |
| 5 | Manager dashboard | 4–5 days |
| 6 | Admin panel | 2–3 days |
| 7 | AI assistant | 2 days |
| 8 | Polish | 2–3 days |

---

## 12. Risks & Mitigations

| Risk | Mitigation |
|-----|-----------|
| Payment failures | Early testing |
| Data inconsistency | Strong schema validation |
| KYC misuse | Secure storage |
| Low supply (hostels) | Seed initial partners |

---


---
