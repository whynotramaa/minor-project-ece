export type AuthFlow = "login" | "register" | "logout";

export type AuthFailureKind =
  | "invalid-credentials"
  | "duplicate-email"
  | "network"
  | "session-expired"
  | "unknown";

export type AuthFailure = {
  kind: AuthFailureKind;
  message: string;
  retryable: boolean;
};

const AUTH_ERROR_MESSAGE_MAX_LENGTH = 140;

type ErrorLike = {
  message?: string;
  status?: number;
  statusCode?: number;
  code?: string;
  error?: {
    code?: string;
    message?: string;
  };
};

function getStatus(error: ErrorLike): number | undefined {
  if (typeof error.status === "number") {
    return error.status;
  }

  if (typeof error.statusCode === "number") {
    return error.statusCode;
  }

  return undefined;
}

function getCode(error: ErrorLike): string {
  const primary = typeof error.code === "string" ? error.code : "";
  const nested = typeof error.error?.code === "string" ? error.error.code : "";
  return `${primary} ${nested}`.trim().toLowerCase();
}

function getMessage(error: ErrorLike): string {
  const primary = typeof error.message === "string" ? error.message : "";
  const nested = typeof error.error?.message === "string" ? error.error.message : "";
  return `${primary} ${nested}`.trim().toLowerCase();
}

function sanitizeDisplayMessage(message: string): string {
  const compact = message.replace(/\s+/g, " ").trim();
  if (!compact) {
    return "";
  }

  return compact
    .replace(/\[CONVEX[^\]]*\]\s*/gi, "")
    .replace(/\[Request ID:[^\]]*\]\s*/gi, "")
    .replace(/^Server Error\s*/i, "")
    .replace(/^Uncaught Error:\s*/i, "")
    .replace(/^Error:\s*/i, "")
    .trim();
}

function truncateMessage(message: string, maxLength = AUTH_ERROR_MESSAGE_MAX_LENGTH): string {
  if (message.length <= maxLength) {
    return message;
  }

  return `${message.slice(0, maxLength - 3).trimEnd()}...`;
}

function getDisplayMessage(error: ErrorLike): string | null {
  const candidates = [error.error?.message, error.message]
    .filter((value): value is string => typeof value === "string" && value.trim().length > 0)
    .map((value) => sanitizeDisplayMessage(value))
    .filter((value) => value.length > 0);

  if (candidates.length === 0) {
    return null;
  }

  return truncateMessage(candidates[0]);
}

function includesAny(value: string, parts: string[]): boolean {
  return parts.some((part) => value.includes(part));
}

function getDefaultMessage(kind: AuthFailureKind, flow: AuthFlow): string {
  if (kind === "invalid-credentials") {
    return "Email or password is incorrect. Please try again.";
  }

  if (kind === "duplicate-email") {
    return "An account with this email already exists. Try signing in instead.";
  }

  if (kind === "network") {
    return "Network issue while contacting authentication services. Check your connection and retry.";
  }

  if (kind === "session-expired") {
    if (flow === "logout") {
      return "Your session is already expired. You are signed out.";
    }

    return "Your session expired. Please sign in again.";
  }

  if (flow === "register") {
    return "Unable to create your account right now. Please try again.";
  }

  if (flow === "logout") {
    return "Unable to sign out right now. Please try again.";
  }

  return "Unable to sign in right now. Please try again.";
}

function inferKind(error: ErrorLike, flow: AuthFlow): AuthFailureKind {
  const status = getStatus(error);
  const code = getCode(error);
  const message = getMessage(error);
  const summary = `${code} ${message}`;

  if (
    includesAny(summary, [
      "invalid credential",
      "invalid credentials",
      "invalid email or password",
      "invalid password",
      "wrong password",
      "user not found",
      "invalid login",
      "invalid_email_or_password",
    ])
  ) {
    return "invalid-credentials";
  }

  if (
    includesAny(summary, [
      "email already",
      "already exists",
      "duplicate",
      "email in use",
      "email has been taken",
      "user already",
      "user_exists",
    ])
  ) {
    return "duplicate-email";
  }

  if (status === 401 || status === 403) {
    return "session-expired";
  }

  if (includesAny(summary, ["session expired", "unauthorized", "token expired", "not authenticated"])) {
    return "session-expired";
  }

  if (
    status === 0 ||
    status === 408 ||
    status === 429 ||
    (typeof status === "number" && status >= 500) ||
    includesAny(summary, [
      "network",
      "timeout",
      "timed out",
      "failed to fetch",
      "fetch failed",
      "connection",
      "offline",
      "ecconn",
    ])
  ) {
    return "network";
  }

  if (flow === "logout" && includesAny(summary, ["session", "token"])) {
    return "session-expired";
  }

  return "unknown";
}

export function normalizeAuthFailure(error: unknown, flow: AuthFlow): AuthFailure {
  const normalized: ErrorLike =
    typeof error === "object" && error !== null ? (error as ErrorLike) : { message: String(error ?? "") };

  const kind = inferKind(normalized, flow);
  const fallbackMessage = getDefaultMessage(kind, flow);
  const backendMessage = getDisplayMessage(normalized);

  const shouldUseBackendMessage =
    Boolean(backendMessage) &&
    kind !== "network" &&
    !(kind === "session-expired" && flow === "logout");

  const message = shouldUseBackendMessage ? backendMessage ?? fallbackMessage : fallbackMessage;

  return {
    kind,
    message,
    retryable: kind === "network" || kind === "unknown",
  };
}
