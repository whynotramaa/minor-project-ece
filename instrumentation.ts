import { initObservability } from "@/lib/observability";

export function register(): void {
  initObservability({
    sentryDsn: process.env.SENTRY_DSN,
    posthogKey: process.env.NEXT_PUBLIC_POSTHOG_KEY,
    posthogHost: process.env.NEXT_PUBLIC_POSTHOG_HOST,
  });
}
