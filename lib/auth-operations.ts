import type { AuthFailure } from "./auth-errors";
import { normalizeAuthFailure } from "./auth-errors";
import { recordAuthAttempt } from "./observability";
import type { AppRole } from "./roles";

type AssignableRole = Exclude<AppRole, "admin">;

export type AuthResult =
  | {
    ok: true;
    role?: AppRole;
  }
  | {
    ok: false;
    failure: AuthFailure;
  };

type AuthResponse = {
  error?: unknown;
};

type LoginDeps = {
  signInEmail: (args: { email: string; password: string }) => Promise<AuthResponse>;
  syncCurrentUser: (args: Record<string, never>) => Promise<{ role: AppRole }>;
};

type RegisterDeps = {
  signUpEmail: (args: { name: string; email: string; password: string }) => Promise<AuthResponse>;
  syncCurrentUser: (args: { role: AssignableRole }) => Promise<{ role: AppRole }>;
};

type AdminRegisterDeps = {
  signUpEmail: (args: { name: string; email: string; password: string }) => Promise<AuthResponse>;
  signInEmail: (args: { email: string; password: string }) => Promise<AuthResponse>;
  syncAdminCurrentUser: (args: { adminPassword: string }) => Promise<{ role: AppRole }>;
};

type LogoutDeps = {
  signOut: () => Promise<AuthResponse>;
};

export async function signInAndSyncCurrentUser(
  args: { email: string; password: string },
  deps: LoginDeps,
): Promise<AuthResult> {
  try {
    const authResult = await deps.signInEmail({
      email: args.email,
      password: args.password,
    });

    if (authResult.error) {
      recordAuthAttempt("login", false);
      return {
        ok: false,
        failure: normalizeAuthFailure(authResult.error, "login"),
      };
    }

    const syncResult = await deps.syncCurrentUser({});
    recordAuthAttempt("login", true);

    return { ok: true, role: syncResult.role };
  } catch (error) {
    recordAuthAttempt("login", false);
    return {
      ok: false,
      failure: normalizeAuthFailure(error, "login"),
    };
  }
}

export async function signUpAndSyncCurrentUser(
  args: { name: string; email: string; password: string; role: AssignableRole },
  deps: RegisterDeps,
): Promise<AuthResult> {
  try {
    const authResult = await deps.signUpEmail({
      name: args.name,
      email: args.email,
      password: args.password,
    });

    if (authResult.error) {
      recordAuthAttempt("register", false);
      return {
        ok: false,
        failure: normalizeAuthFailure(authResult.error, "register"),
      };
    }

    const syncResult = await deps.syncCurrentUser({ role: args.role });
    recordAuthAttempt("register", true);

    return { ok: true, role: syncResult.role };
  } catch (error) {
    recordAuthAttempt("register", false);
    return {
      ok: false,
      failure: normalizeAuthFailure(error, "register"),
    };
  }
}

export async function signUpAndSyncAdminUser(
  args: { name: string; email: string; password: string },
  deps: AdminRegisterDeps,
): Promise<AuthResult> {
  try {
    const signUpResult = await deps.signUpEmail({
      name: args.name,
      email: args.email,
      password: args.password,
    });

    if (signUpResult.error) {
      const signUpFailure = normalizeAuthFailure(signUpResult.error, "register");

      if (signUpFailure.kind === "duplicate-email") {
        const signInResult = await deps.signInEmail({
          email: args.email,
          password: args.password,
        });

        if (signInResult.error) {
          recordAuthAttempt("register", false);
          return {
            ok: false,
            failure: normalizeAuthFailure(signInResult.error, "login"),
          };
        }
      } else {
        recordAuthAttempt("register", false);
        return {
          ok: false,
          failure: signUpFailure,
        };
      }
    }

    const syncResult = await deps.syncAdminCurrentUser({ adminPassword: args.password });
    recordAuthAttempt("register", true);

    return { ok: true, role: syncResult.role };
  } catch (error) {
    recordAuthAttempt("register", false);
    return {
      ok: false,
      failure: normalizeAuthFailure(error, "register"),
    };
  }
}

export async function signOutUser(deps: LogoutDeps): Promise<AuthResult> {
  try {
    const authResult = await deps.signOut();

    if (authResult.error) {
      const failure = normalizeAuthFailure(authResult.error, "logout");

      // Sign out is idempotent; expired sessions should still be treated as signed out.
      if (failure.kind === "session-expired") {
        recordAuthAttempt("logout", true);
        return { ok: true };
      }

      recordAuthAttempt("logout", false);
      return { ok: false, failure };
    }

    recordAuthAttempt("logout", true);
    return { ok: true };
  } catch (error) {
    const failure = normalizeAuthFailure(error, "logout");

    if (failure.kind === "session-expired") {
      recordAuthAttempt("logout", true);
      return { ok: true };
    }

    recordAuthAttempt("logout", false);
    return { ok: false, failure };
  }
}
