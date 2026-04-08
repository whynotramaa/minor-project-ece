const requiredServerVars = ["BETTER_AUTH_SECRET", "BETTER_AUTH_URL"] as const;
const requiredPublicVars = ["NEXT_PUBLIC_CONVEX_URL"] as const;

type ServerVar = (typeof requiredServerVars)[number];
type PublicVar = (typeof requiredPublicVars)[number];

function requireEnv(name: string, value: string | undefined): string {
  if (!value || value.trim().length === 0) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function requireUrl(name: string, value: string | undefined): string {
  const parsed = requireEnv(name, value);
  try {
    new URL(parsed);
    return parsed;
  } catch {
    throw new Error(`Environment variable ${name} must be a valid URL`);
  }
}

function readServerEnv(): Record<ServerVar, string> {
  return {
    BETTER_AUTH_SECRET: requireEnv("BETTER_AUTH_SECRET", process.env.BETTER_AUTH_SECRET),
    BETTER_AUTH_URL: requireUrl("BETTER_AUTH_URL", process.env.BETTER_AUTH_URL),
  };
}

function readPublicEnv(): Record<PublicVar, string> {
  return {
    NEXT_PUBLIC_CONVEX_URL: requireUrl(
      "NEXT_PUBLIC_CONVEX_URL",
      process.env.NEXT_PUBLIC_CONVEX_URL,
    ),
  };
}

export const env = {
  server: readServerEnv(),
  public: readPublicEnv(),
};

export const envKeys = {
  server: requiredServerVars,
  public: requiredPublicVars,
};
