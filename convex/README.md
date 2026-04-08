# Convex Workspace Notes

## Files
- `schema.ts`: canonical data model for Convex tables.
- `auth.config.ts`: JWT provider configuration for auth-enabled queries and mutations.
- `health.ts`: lightweight query endpoints for environment checks.

## Deployment Environments

Development:
- Use `.env.local` with `CONVEX_DEPLOYMENT=dev:<deployment-name>`.
- Start local sync with `npx convex dev`.

Production:
- Set production deployment in your hosting environment.
- Keep production `CONVEX_DEPLOYMENT` and `NEXT_PUBLIC_CONVEX_URL` separate from dev.

## Notes
- Do not commit real secrets.
- Keep schema updates coordinated with migration steps in future phases.
