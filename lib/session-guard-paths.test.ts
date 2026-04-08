import { describe, expect, it } from "vitest";
import {
  createLoginRedirectPath,
  createUnauthorizedRedirectPath,
  isPathProtected,
  resolveSafeRedirectPath,
} from "./session-guard-paths";

describe("session guard path helpers", () => {
  it("identifies protected routes", () => {
    expect(isPathProtected("/explore")).toBe(true);
    expect(isPathProtected("/dashboard")).toBe(true);
    expect(isPathProtected("/dashboard/upcoming")).toBe(true);
    expect(isPathProtected("/warden/queue")).toBe(true);
    expect(isPathProtected("/staffs")).toBe(true);
    expect(isPathProtected("/staffs/tasks")).toBe(true);
    expect(isPathProtected("/admin/users")).toBe(true);
    expect(isPathProtected("/login")).toBe(false);
    expect(isPathProtected("/")).toBe(false);
  });

  it("creates login redirect with encoded next path", () => {
    const redirectPath = createLoginRedirectPath("/dashboard", "?tab=upcoming&sort=latest");
    expect(redirectPath).toBe("/login?next=%2Fdashboard%3Ftab%3Dupcoming%26sort%3Dlatest");
  });

  it("creates unauthorized redirect path", () => {
    expect(createUnauthorizedRedirectPath("/admin")).toBe("/unauthorized?from=%2Fadmin");
  });

  it("resolves only safe post-auth redirects", () => {
    expect(resolveSafeRedirectPath("/dashboard", "/")).toBe("/dashboard");
    expect(resolveSafeRedirectPath("https://evil.site", "/dashboard")).toBe("/dashboard");
    expect(resolveSafeRedirectPath("//evil.site", "/dashboard")).toBe("/dashboard");
    expect(resolveSafeRedirectPath("/login?next=%2Fadmin", "/dashboard")).toBe("/dashboard");
  });
});
