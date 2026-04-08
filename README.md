# Orbya

Orbya is an end-to-end travel package platform built with Next.js and Convex.

## Phase 0 Baseline

The repository includes a foundation baseline for local development and CI:

- TypeScript strict mode via `tsconfig.json`.
- Linting, typecheck, formatting, and build scripts.
- Convex schema and auth config stubs.
- Environment variable contract with `.env.example`.
- Observability placeholders via `instrumentation.ts`.
- CI workflow for lint, typecheck, and build.

## Auth Reliability Target (Phase 1)

- Auth success-rate target: `>= 99%` across login/register/logout attempts.
- Runtime measurement is emitted via `recordAuthAttempt` in `lib/observability/index.ts`.

## Project Structure

- `app/`: Next.js application routes.
- `convex/`: Convex schema and backend functions.
- `components/`: Shared UI components.
- `features/`: Feature-level modules.
- `lib/`: Utilities, environment validation, and observability setup.
- `types/`: Shared TypeScript domain types.

## Requirements

- Node.js 20+
- npm 10+

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create your local environment file:

```bash
cp .env.example .env.local
```

3. Fill required values in `.env.local`.

4. Start the app:

```bash
npm run dev
```

## Environment Variables

Required server variables:

- `BETTER_AUTH_SECRET`
- `BETTER_AUTH_URL`

Required public variables:

- `NEXT_PUBLIC_CONVEX_URL`

Optional baseline placeholders:

- `NEXT_PUBLIC_CONVEX_SITE_URL`
- `AUTH_REQUIRE_EMAIL_VERIFICATION`
- `NEXT_PUBLIC_AUTH_EMAIL_VERIFICATION_REQUIRED`
- `NEXT_PUBLIC_POSTHOG_KEY`
- `NEXT_PUBLIC_POSTHOG_HOST`
- `SENTRY_DSN`

## Commands

- `npm run dev`: Start local development server.
- `npm run lint`: Run ESLint.
- `npm run typecheck`: Run TypeScript checks.
- `npm run format`: Format files with Prettier.
- `npm run format:check`: Validate formatting.
- `npm run build`: Create production build.
- `npm run ci:check`: Run lint + typecheck + build.

## Convex Baseline

- `convex/schema.ts` defines the initial `users` table and indexes.
- `convex/auth.config.ts` is prepared for JWT provider configuration.
- `convex/health.ts` contains simple health queries.

## CI

GitHub Actions workflow at `.github/workflows/ci.yml` runs:

1. `npm ci`
2. `npm run lint`
3. `npm run typecheck`
4. `npm run build`
