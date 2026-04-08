import { v } from "convex/values";

export const roleValidator = v.union(
  v.literal("student"),
  v.literal("warden"),
  v.literal("staffs"),
  v.literal("admin"),
);

export const assignableRoleValidator = v.union(
  v.literal("student"),
  v.literal("warden"),
  v.literal("staffs"),
);

export type UserRole = "student" | "warden" | "staffs" | "admin";
export type AssignableUserRole = "student" | "warden" | "staffs";
