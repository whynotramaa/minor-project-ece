import { describe, expect, it, vi } from "vitest";
import {
  signInAndSyncCurrentUser,
  signOutUser,
  signUpAndSyncCurrentUser,
} from "./auth-operations";

describe("auth operations", () => {
  it("handles login happy path and syncs user", async () => {
    const signInEmail = vi.fn().mockResolvedValue({ error: null });
    const syncCurrentUser = vi.fn().mockResolvedValue({ userId: "user_1", role: "student" });

    const result = await signInAndSyncCurrentUser(
      {
        email: "user@example.com",
        password: "super-secure",
      },
      {
        signInEmail,
        syncCurrentUser,
      },
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.role).toBe("student");
    }
    expect(signInEmail).toHaveBeenCalledTimes(1);
    expect(syncCurrentUser).toHaveBeenCalledTimes(1);
    expect(syncCurrentUser).toHaveBeenCalledWith({});
  });

  it("returns invalid-credentials for bad login", async () => {
    const signInEmail = vi.fn().mockResolvedValue({
      error: {
        message: "Invalid credentials",
        status: 401,
      },
    });
    const syncCurrentUser = vi.fn();

    const result = await signInAndSyncCurrentUser(
      {
        email: "user@example.com",
        password: "wrong-password",
      },
      {
        signInEmail,
        syncCurrentUser,
      },
    );

    expect(result.ok).toBe(false);

    if (!result.ok) {
      expect(result.failure.kind).toBe("invalid-credentials");
      expect(result.failure.retryable).toBe(false);
    }

    expect(syncCurrentUser).not.toHaveBeenCalled();
  });

  it("returns duplicate-email for register collisions", async () => {
    const signUpEmail = vi.fn().mockResolvedValue({
      error: {
        message: "Email already exists",
        status: 409,
      },
    });
    const syncCurrentUser = vi.fn();

    const result = await signUpAndSyncCurrentUser(
      {
        name: "Rama",
        email: "user@example.com",
        password: "very-secure",
        role: "student",
      },
      {
        signUpEmail,
        syncCurrentUser,
      },
    );

    expect(result.ok).toBe(false);

    if (!result.ok) {
      expect(result.failure.kind).toBe("duplicate-email");
      expect(result.failure.retryable).toBe(false);
    }

    expect(syncCurrentUser).not.toHaveBeenCalled();
  });

  it("treats expired session as successful logout", async () => {
    const signOut = vi.fn().mockResolvedValue({
      error: {
        message: "Session expired",
        status: 401,
      },
    });

    const result = await signOutUser({ signOut });

    expect(result.ok).toBe(true);
    expect(signOut).toHaveBeenCalledTimes(1);
  });

  it("handles regular logout success", async () => {
    const signOut = vi.fn().mockResolvedValue({ error: null });

    const result = await signOutUser({ signOut });

    expect(result.ok).toBe(true);
    expect(signOut).toHaveBeenCalledTimes(1);
  });
});
