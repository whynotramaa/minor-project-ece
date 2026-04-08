# Orbya Implementation Todo Plan

This plan breaks the PRD into small, trackable phases with clear review gates.

## Tracking Legend
- [ ] Not started
- [~] In progress
- [x] Done
- Owner: Eng / Product / Design / QA
- Review: Demo + QA checklist + sign-off notes

## Phase 0 - Foundation and Environment
Goal: stable local/dev setup and architecture baseline before feature work.

### Tasks
- [x] Initialize project standards (TypeScript strict mode, linting, formatting, env schema).
- [x] Set up Convex project structure and deployment environments (dev + prod).
- [x] Define initial folder structure for app routes and shared modules.
- [x] Add observability baseline (Sentry + PostHog placeholders).
- [x] Create CI checks for lint, typecheck, and build.

### Exit Criteria
- [x] `npm run lint`, typecheck, and build pass in CI.
- [x] Convex dev deployment connected.
- [x] Environment variable contract documented.

### Review Checkpoint
- [x] Architecture + tooling review with engineering.

---

## Phase 1 - Authentication Reliability (Must Not Fail)
Goal: users can register and login without failure under normal conditions, with complete backend flow in Convex.

### Scope
- Email/password auth.
- Session creation, validation, logout.
- Basic registration flow.
- Persist user profile in Convex DB.

### Tasks
- [x] Implement auth provider integration (better-auth) in Next.js app.
- [x] Create Convex `users` table schema (`email`, `role`, `createdAt`, profile fields).
- [x] Write auth sync flow: on successful signup/login, upsert user in Convex.
- [x] Add login page + register page with client/server validation.
- [x] Add email verification placeholder flow (or feature flag if deferred).
- [x] Add robust error states (invalid creds, network failure, duplicate email).
- [x] Add loading and retry UX for auth actions.
- [x] Add session guard utility for protected routes.
- [x] Add tests: happy path, invalid credentials, expired session, logout.

### Exit Criteria
- [x] Signup -> login -> session restore works consistently.
- [x] User record always exists in Convex after first successful login.
- [x] No unhandled auth errors in UI.
- [x] Auth success rate target established and measured.

### Review Checkpoint
- [ ] QA sign-off on auth regression checklist.
- [ ] Product sign-off on frictionless login journey.

---

## Phase 2 - Role-Based Access Control (RBAC)
Goal: role-based routing and permissions for Traveller, Agent, and Admin.

### Scope
- Roles in data model.
- Role-aware route protection.
- Unauthorized handling UX.

### Tasks
- [x] Extend user schema with canonical role enum.
- [x] Implement role assignment during registration flow.
- [x] Add middleware/guards for route-level protection.
- [x] Protect traveller routes (`/explore`, `/dashboard`, checkout).
- [x] Protect agent routes (`/agent`, `/agent/*`).
- [x] Protect admin routes (`/admin`, `/admin/*`).
- [x] Add unauthorized screens and safe redirects.
- [x] Add server-side checks in Convex functions for sensitive actions.
- [x] Add tests for cross-role access attempts.

### Exit Criteria
- [x] Users cannot access unauthorized routes or actions.
- [x] Role-based redirects are deterministic.
- [x] Convex mutations/queries enforce role checks.

### Review Checkpoint
- [ ] Security review for privilege boundaries.

---

## Phase 3 - User Profiles and Onboarding
Goal: complete initial profile journeys for Traveller and Agent entry point.

### Tasks
- [x] Traveller onboarding form and profile completion.
- [x] Agent onboarding entry (pre-KYC status).
- [x] Profile edit screens and validation.
- [x] Convex data models for profile metadata.
- [x] Basic notifications for onboarding completion.

### Exit Criteria
- [x] New users can complete profile flows end-to-end.
- [x] Profile data persists and reloads correctly.

### Review Checkpoint
- [ ] UX review for onboarding friction.

---

## Phase 4 - Agent KYC Workflow
Goal: implement trust pipeline for agent verification.

### Tasks
- [x] Build multi-step KYC flow (personal, business, docs, bank, review).
- [x] Configure Convex Storage for document uploads (size/type limits).
- [x] Create `agents` and `kyc_documents` schema relations.
- [x] Add status machine: Draft -> Submitted -> Pending -> Approved/Rejected.
- [x] Build admin review actions for KYC approvals/rejections.
- [x] Add audit log events for KYC decisions.

### Exit Criteria
- [x] Agent can submit full KYC with required documents.
- [x] Admin can approve/reject with reason.
- [x] Status transitions are enforced.

### Review Checkpoint
- [ ] Compliance and data-security review.

---

## Phase 5 - Explore and Package Discovery
Goal: travellers can browse, search, and filter package inventory quickly.

### Tasks
- [ ] Create `packages` schema and indexes for search/filter fields.
- [ ] Build Explore page package grid with responsive layout.
- [ ] Add search input + filters + sort options.
- [ ] Add pagination/infinite loading strategy.
- [ ] Add empty/loading/error states.
- [ ] Instrument search latency metrics.

### Exit Criteria
- [ ] Explore page usable on mobile and desktop.
- [ ] Search/filter responses meet target (< 500ms where feasible).

### Review Checkpoint
- [ ] Product review on relevance and conversion UX.

---

## Phase 6 - Package Detail Experience
Goal: package details provide enough trust and clarity to initiate booking.

### Tasks
- [ ] Build detail page (`/package/[id]`) with gallery and itinerary sections.
- [ ] Add agent identity and trust indicators.
- [ ] Add reviews model and display.
- [ ] Add sticky booking CTA with pricing summary.
- [ ] Add availability and policy presentation.

### Exit Criteria
- [ ] Users can evaluate package and proceed to booking confidently.
- [ ] Core details render with no blocking layout issues.

### Review Checkpoint
- [ ] Design + product conversion walkthrough.

---

## Phase 7 - Booking and Payment (Polar)
Goal: complete booking flow from initiation to confirmed state.

### Tasks
- [ ] Create `bookings` schema and status lifecycle.
- [ ] Implement checkout flow (`/checkout/[id]`): initiate -> review -> pay -> confirm.
- [ ] Integrate Polar payment session creation.
- [ ] Implement webhook handling for payment outcomes.
- [ ] Ensure idempotent booking confirmation logic.
- [ ] Add cancellation and failure handling states.
- [ ] Send confirmation notifications/email.

### Exit Criteria
- [ ] Successful payment creates confirmed booking reliably.
- [ ] Failed payment does not create inconsistent booking data.
- [ ] Booking completion rate tracking available.

### Review Checkpoint
- [ ] Financial flow test pass + reconciliation sanity check.

---

## Phase 8 - Traveller Dashboard
Goal: travellers can manage trips and account history.

### Tasks
- [ ] Build trips view (Upcoming/Past/Cancelled).
- [ ] Add wishlist support and UI.
- [ ] Add profile management section.
- [ ] Add booking detail drill-down pages.

### Exit Criteria
- [ ] Traveller can view and manage post-booking lifecycle.

### Review Checkpoint
- [ ] Usability review with real booking scenarios.

---

## Phase 9 - Agent Dashboard
Goal: agents can operate business workflows on-platform.

### Tasks
- [ ] Stats overview cards (bookings, conversion, revenue snapshot).
- [ ] Package CRUD management screens.
- [ ] Booking management queue.
- [ ] Revenue tracking and payout status display.
- [ ] Add guardrails for incomplete KYC.

### Exit Criteria
- [ ] Verified agent can publish and manage packages end-to-end.

### Review Checkpoint
- [ ] Agent operations review with sample data.

---

## Phase 10 - Admin Panel and Moderation
Goal: operations team can control trust, content quality, and disputes.

### Tasks
- [ ] Build admin overview dashboard.
- [ ] Add KYC approval workspace.
- [ ] Add user management tools.
- [ ] Add package moderation queue.
- [ ] Add dispute handling workflow and notes.

### Exit Criteria
- [ ] Admin can perform all critical trust/moderation actions.

### Review Checkpoint
- [ ] Internal operations dry-run.

---

## Phase 11 - AI Assistant
Goal: conversational package recommendation and support flow.

### Tasks
- [ ] Add chat widget shell to traveller-facing pages.
- [ ] Integrate Groq + Vercel AI SDK streaming responses.
- [ ] Add query understanding for travel intent.
- [ ] Connect recommendations to package search results.
- [ ] Add guardrails, fallback responses, and logging.

### Exit Criteria
- [ ] Assistant responds with useful recommendations and stable latency.

### Review Checkpoint
- [ ] AI quality review with prompt test set.

---

## Phase 12 - Quality, Security, and Launch Readiness
Goal: production hardening and v1 launch readiness.

### Tasks
- [ ] End-to-end test pass on core funnels (auth, explore, checkout, dashboards).
- [ ] Security hardening (RBAC audit, input validation, rate limits).
- [ ] Performance tuning to meet non-functional targets.
- [ ] Error monitoring dashboards and alerting thresholds.
- [ ] Final analytics instrumentation for key metrics.
- [ ] Launch checklist and rollback plan.

### Exit Criteria
- [ ] Critical severity bug count = 0.
- [ ] Core performance and uptime targets validated.
- [ ] Stakeholder go-live sign-off complete.

### Review Checkpoint
- [ ] Final go/no-go meeting.

---

## Cross-Phase Ongoing Workstreams
- [ ] Design system consistency and accessibility checks.
- [ ] Documentation updates (architecture, runbooks, onboarding).
- [ ] Data migrations/versioning discipline in Convex.
- [ ] Weekly KPI review against PRD metrics.

## Suggested Execution Cadence
- Sprint 1: Phases 0-2
- Sprint 2: Phases 3-5
- Sprint 3: Phases 6-7
- Sprint 4: Phases 8-10
- Sprint 5: Phases 11-12 + launch prep
