import { redirect } from "next/navigation";
import { api } from "@/convex/_generated/api";
import { fetchAuthQuery, isAuthenticated } from "@/lib/auth-server";
import { getRoleHomePath, hasRoleAccess, type AppRole } from "./roles";
import {
  createLoginRedirectPath,
  createUnauthorizedRedirectPath,
  isPathProtected,
} from "./session-guard-paths";

export async function requireSession(pathname: string, search = ""): Promise<void> {
  if (!(await isAuthenticated())) {
    redirect(createLoginRedirectPath(pathname, search));
  }
}

export async function getCurrentRole(): Promise<AppRole | null> {
  const authenticated = await isAuthenticated();
  if (!authenticated) {
    return null;
  }

  const profile = await fetchAuthQuery(api.users.getMyProfile, {});
  return profile?.role ?? null;
}

export async function requireRole(
  pathname: string,
  allowedRoles: ReadonlyArray<AppRole>,
  search = "",
): Promise<AppRole> {
  await requireSession(pathname, search);

  const role = await getCurrentRole();
  if (!role) {
    redirect(createLoginRedirectPath(pathname, search));
  }

  if (!hasRoleAccess(role, allowedRoles)) {
    redirect(createUnauthorizedRedirectPath(pathname));
  }

  return role;
}

export async function redirectIfAuthenticated(destination: string): Promise<void> {
  if (await isAuthenticated()) {
    redirect(destination);
  }
}

export async function redirectAuthenticatedUserToRoleHome(): Promise<void> {
  if (!(await isAuthenticated())) {
    return;
  }

  const role = await getCurrentRole();
  if (!role) {
    redirect("/");
  }

  redirect(getRoleHomePath(role));
}

export { isPathProtected, createLoginRedirectPath };
