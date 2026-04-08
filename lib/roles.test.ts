import { describe, expect, it } from "vitest";
import { getRoleHomePath, hasRoleAccess } from "./roles";

describe("roles", () => {
  it("maps each role to deterministic home route", () => {
    expect(getRoleHomePath("student")).toBe("/dashboard");
    expect(getRoleHomePath("warden")).toBe("/warden");
    expect(getRoleHomePath("staffs")).toBe("/staffs");
    expect(getRoleHomePath("admin")).toBe("/admin");
  });

  it("blocks cross-role route access attempts", () => {
    expect(hasRoleAccess("student", ["student"])).toBe(true);
    expect(hasRoleAccess("student", ["warden"])).toBe(false);
    expect(hasRoleAccess("warden", ["admin"])).toBe(false);
    expect(hasRoleAccess("staffs", ["staffs"])).toBe(true);
    expect(hasRoleAccess("staffs", ["student"])).toBe(false);
    expect(hasRoleAccess("admin", ["student"])).toBe(false);
    expect(hasRoleAccess("admin", ["admin"])).toBe(true);
  });
});
