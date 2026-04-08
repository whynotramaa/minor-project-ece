import { mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import { v } from "convex/values";
import { authComponent } from "./auth";
import { assignableRoleValidator, roleValidator, type UserRole } from "./roles";

type ConvexCtx = QueryCtx | MutationCtx;

const SPECIAL_ADMIN_EMAIL = "admin@mail.com";
const SPECIAL_ADMIN_PASSWORD = "rama###67";

async function requireCurrentUserProfile(ctx: ConvexCtx) {
  const authUser = await authComponent.safeGetAuthUser(ctx);
  if (!authUser) {
    throw new Error("Not authenticated");
  }

  const profile = await ctx.db
    .query("users")
    .withIndex("by_authUserId", (q) => q.eq("authUserId", authUser._id))
    .unique();

  if (!profile) {
    throw new Error("User profile not found");
  }

  return profile;
}

function ensureRole(role: UserRole, allowedRoles: ReadonlyArray<UserRole>) {
  if (!allowedRoles.includes(role)) {
    throw new Error("Forbidden");
  }
}

export const getMyProfile = query({
  args: {},
  handler: async (ctx) => {
    const authUser = await authComponent.safeGetAuthUser(ctx);
    if (!authUser) {
      return null;
    }

    const profile = await ctx.db
      .query("users")
      .withIndex("by_authUserId", (q) => q.eq("authUserId", authUser._id))
      .unique();

    return profile;
  },
});

export const getMyRole = query({
  args: {},
  handler: async (ctx) => {
    const authUser = await authComponent.safeGetAuthUser(ctx);
    if (!authUser) {
      return null;
    }

    const profile = await ctx.db
      .query("users")
      .withIndex("by_authUserId", (q) => q.eq("authUserId", authUser._id))
      .unique();

    return profile?.role ?? null;
  },
});

export const syncCurrentUser = mutation({
  args: {
    role: v.optional(assignableRoleValidator),
  },
  handler: async (ctx, args) => {
    const authUser = await authComponent.safeGetAuthUser(ctx);
    if (!authUser) {
      throw new Error("Not authenticated");
    }

    const now = Date.now();
    const existing = await ctx.db
      .query("users")
      .withIndex("by_authUserId", (q) => q.eq("authUserId", authUser._id))
      .unique();

    const fullName = authUser.name ?? undefined;

    if (existing) {
      await ctx.db.patch(existing._id, {
        email: authUser.email,
        fullName,
        updatedAt: now,
      });

      return {
        userId: existing._id,
        role: existing.role,
      };
    }

    const assignedRole = args.role ?? "student";

    const userId = await ctx.db.insert("users", {
      authUserId: authUser._id,
      email: authUser.email,
      role: assignedRole,
      fullName,
      createdAt: now,
      updatedAt: now,
    });

    return {
      userId,
      role: assignedRole,
    };
  },
});

export const syncAdminCurrentUser = mutation({
  args: {
    adminPassword: v.string(),
  },
  handler: async (ctx, args) => {
    const authUser = await authComponent.safeGetAuthUser(ctx);
    if (!authUser) {
      throw new Error("Not authenticated");
    }

    if (authUser.email.toLowerCase() !== SPECIAL_ADMIN_EMAIL || args.adminPassword !== SPECIAL_ADMIN_PASSWORD) {
      throw new Error("Invalid admin bootstrap credentials");
    }

    const now = Date.now();
    const existing = await ctx.db
      .query("users")
      .withIndex("by_authUserId", (q) => q.eq("authUserId", authUser._id))
      .unique();

    const fullName = authUser.name ?? undefined;

    if (existing) {
      await ctx.db.patch(existing._id, {
        email: authUser.email,
        fullName,
        role: "admin",
        updatedAt: now,
      });

      return {
        userId: existing._id,
        role: "admin" as const,
      };
    }

    const userId = await ctx.db.insert("users", {
      authUserId: authUser._id,
      email: authUser.email,
      role: "admin",
      fullName,
      createdAt: now,
      updatedAt: now,
    });

    return {
      userId,
      role: "admin" as const,
    };
  },
});

export const listUsersForAdmin = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const profile = await requireCurrentUserProfile(ctx);
    ensureRole(profile.role, ["admin"]);

    const boundedLimit = Math.min(Math.max(args.limit ?? 25, 1), 50);
    return await ctx.db.query("users").order("desc").take(boundedLimit);
  },
});

export const setUserRoleByAdmin = mutation({
  args: {
    userId: v.id("users"),
    role: roleValidator,
  },
  handler: async (ctx, args) => {
    const profile = await requireCurrentUserProfile(ctx);
    ensureRole(profile.role, ["admin"]);

    if (profile._id === args.userId && args.role !== "admin") {
      throw new Error("Admin cannot demote self");
    }

    const targetUser = await ctx.db.get(args.userId);
    if (!targetUser) {
      throw new Error("Target user not found");
    }

    await ctx.db.patch(args.userId, {
      role: args.role,
      updatedAt: Date.now(),
    });

    return {
      userId: args.userId,
      role: args.role,
    };
  },
});
