# Orbya
## End-to-End Travel Package Platform

**Product Requirements Document | v1.0 | April 2026**

- **Status:** Draft
- **Version:** 1.0
- **Date:** April 2026
- **Authors:** Founding Technical Team
- **Stakeholders:** Engineering, Design, Product, Business

---

## 1. Product Overview

Orbya is an end-to-end travel package platform that connects travellers with verified trip agents who curate complete travel packages — flights, stays, experiences, and local transport — all bookable in a single checkout.

Unlike Airbnb (accommodation-only) or MakeMyTrip (flights + hotel separately), Orbya sells curated, agent-crafted travel packages as a single product.

- **Target Market:** India-first (INR pricing, PAN/GST KYC, Polar payments)
- **Platform:** Web only (v1) — Next.js 15
- **User Types:** Travellers, Trip Agents, Admin

---

## 2. Problem Statement

Planning a complete trip today requires a traveller to:

1. Search flights on one platform
2. Book hotels on another
3. Discover experiences manually
4. Coordinate all bookings themselves
5. Handle cancellations across multiple vendors

Agents face fragmentation as well:

- Operate via WhatsApp, Excel sheets, manual transfers
- No unified platform to list, manage, and get paid

---

## 3. Goals & Success Metrics

### 3.1 Product Goals

- Ship a working v1 with full flows
- Enable agent listings + payouts via Polar
- Enable travellers to browse and book
- Build trust via KYC verification

### 3.2 Success Metrics

| Metric | Target (3 months) |
|------|----------------|
| Agent signups (verified) | 50+ |
| Packages listed | 200+ |
| Traveller signups | 1,000+ |
| Bookings completed | 100+ |
| Avg. listing time | < 15 min |
| Booking completion rate | > 60% |

---

## 4. User Personas

### Traveller
- Age: 25–40
- Pain: Fragmented booking process
- Goal: Fast, complete trip booking

### Trip Agent
- Independent consultants / agencies
- Pain: No discovery platform
- Goal: List packages, manage bookings, earn

### Admin
- Orbya internal team
- Goal: Approvals, disputes, monitoring

---

## 5. Scope

### 5.1 In Scope (v1)

- Auth & profiles
- Agent KYC
- Package browsing & filtering
- Booking + payments (Polar)
- Dashboards (Traveller + Agent)
- Admin panel
- AI assistant
- File uploads (Convex)

### 5.2 Out of Scope

- Mobile apps
- Real-time chat
- Third-party APIs
- Multi-currency
- Loyalty system

---

## 6. Tech Stack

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
app/web → traveller platform
app/supplier → agent portal
packages/ui → shared UI
packages/types → shared types
packages/utils → utilities
convex/ → backend


### 7.2 Core Schema

| Table | Key Fields |
|------|-----------|
| users | role, email, phone |
| agents | KYC, business info |
| packages | itinerary, price |
| bookings | status, payment |
| reviews | rating, comment |
| kyc_documents | storage refs |

---

## 8. Features

### 8.1 Authentication
- Email + password
- Google OAuth
- Role-based routing

### 8.2 Traveller Registration
- Basic info + email verification
- Redirect → `/explore`

### 8.3 Agent KYC Flow

1. Personal Details
2. Business Details
3. Document Upload
4. Bank Details
5. Review
6. Pending Status

---

### 8.4 Explore Page

- Package grid
- Search + filters
- Sort options
- Responsive layout

---

### 8.5 Package Detail

- Image gallery
- Itinerary accordion
- Agent info
- Reviews
- Sticky booking CTA

---

### 8.6 Booking Flow

1. Initiate
2. Review
3. Payment (Polar)
4. Confirmation

---

### 8.7 Traveller Dashboard

- Trips (Upcoming / Past / Cancelled)
- Wishlist
- Profile

---

### 8.8 Agent Dashboard

- Stats overview
- Package CRUD
- Booking management
- Revenue tracking

---

### 8.9 Admin Panel

- KYC approvals
- User management
- Package moderation
- Dispute handling

---

### 8.10 AI Assistant

- Chat widget
- Natural language queries
- Package recommendations
- Streaming responses

---

## 9. Page Map

### Public

| Route | Page |
|------|------|
| / | Landing |
| /login | Login |
| /register | Role select |

---

### Traveller

| Route | Page |
|------|------|
| /explore | Browse |
| /package/[id] | Details |
| /checkout/[id] | Payment |
| /dashboard | Trips |

---

### Agent

| Route | Page |
|------|------|
| /agent | Dashboard |
| /agent/trips | Packages |
| /agent/bookings | Bookings |
| /agent/revenue | Earnings |

---

### Admin

| Route | Page |
|------|------|
| /admin | Overview |
| /admin/agents | KYC |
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
| 3 | Explore | 3–4 days |
| 4 | Booking | 3–4 days |
| 5 | Agent Dashboard | 4–5 days |
| 6 | Admin | 2–3 days |
| 7 | AI | 2 days |
| 8 | Polish | 2–3 days |

---

## 12. Risks & Mitigations

| Risk | Mitigation |
|-----|-----------|
| Payments issues | Test early |
| Search limits | Upgrade later |
| KYC leaks | Secure storage |
| API limits | Rate limiting |

---

## 13. Open Questions

- Allow pre-KYC listings?
- Commission %?
- Refund system needed?
- Agent contact before booking?
- GST handling?
- Localization needed?

---

