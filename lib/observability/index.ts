type ObservabilityConfig = {
  sentryDsn?: string;
  posthogKey?: string;
  posthogHost?: string;
};

type AuthFlow = "login" | "register" | "logout";

type AuthMetricsSnapshot = {
  attempts: number;
  successes: number;
  successRate: number;
};

export const AUTH_SUCCESS_RATE_TARGET = 0.99;

const authMetrics: Record<AuthFlow, AuthMetricsSnapshot> = {
  login: { attempts: 0, successes: 0, successRate: 0 },
  register: { attempts: 0, successes: 0, successRate: 0 },
  logout: { attempts: 0, successes: 0, successRate: 0 },
};

let initialized = false;

export function initObservability(config: ObservabilityConfig): void {
  if (initialized) {
    return;
  }

  const hasSentry = Boolean(config.sentryDsn);
  const hasPosthog = Boolean(config.posthogKey);

  if (process.env.NODE_ENV !== "production") {
    console.info("[observability] baseline initialized", {
      sentry: hasSentry,
      posthog: hasPosthog,
      posthogHost: config.posthogHost ?? null,
    });
  }

  initialized = true;
}

export function recordAuthAttempt(flow: AuthFlow, wasSuccessful: boolean): AuthMetricsSnapshot {
  const current = authMetrics[flow];

  current.attempts += 1;
  if (wasSuccessful) {
    current.successes += 1;
  }

  current.successRate = current.attempts === 0 ? 0 : current.successes / current.attempts;

  if (process.env.NODE_ENV !== "production") {
    console.info("[observability] auth-attempt", {
      flow,
      wasSuccessful,
      attempts: current.attempts,
      successes: current.successes,
      successRate: current.successRate,
      target: AUTH_SUCCESS_RATE_TARGET,
    });
  }

  return { ...current };
}
