export const APP_ROLES = ["student", "warden", "staffs", "admin"] as const;

export type AppRole = (typeof APP_ROLES)[number];

const ROLE_HOME_PATH: Record<AppRole, string> = {
  student: "/dashboard",
  warden: "/warden",
  staffs: "/staffs",
  admin: "/admin",
};

export function getRoleHomePath(role: AppRole): string {
  return ROLE_HOME_PATH[role];
}

export function hasRoleAccess(currentRole: AppRole, allowedRoles: ReadonlyArray<AppRole>): boolean {
  return allowedRoles.includes(currentRole);
}
