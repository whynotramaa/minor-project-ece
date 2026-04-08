export const AUTH_REQUIRED_PATH_PREFIXES = [
  "/explore",
  "/dashboard",
  "/warden",
  "/staffs",
  "/admin",
  "/checkout",
] as const;

export function isPathProtected(pathname: string): boolean {
  return AUTH_REQUIRED_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function createLoginRedirectPath(pathname: string, search = ""): string {
  const target = `${pathname}${search}`;
  return `/login?next=${encodeURIComponent(target)}`;
}

export function createUnauthorizedRedirectPath(pathname: string): string {
  return `/unauthorized?from=${encodeURIComponent(pathname)}`;
}

export function resolveSafeRedirectPath(
  maybeRedirectPath: string | null | undefined,
  fallbackPath: string,
): string {
  if (!maybeRedirectPath) {
    return fallbackPath;
  }

  const trimmed = maybeRedirectPath.trim();

  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallbackPath;
  }

  if (trimmed.startsWith("/login") || trimmed.startsWith("/register") || trimmed.startsWith("/api/auth")) {
    return fallbackPath;
  }

  return trimmed;
}
