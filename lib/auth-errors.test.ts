import { describe, expect, it } from "vitest";
import { normalizeAuthFailure } from "./auth-errors";

describe("normalizeAuthFailure", () => {
  it("surfaces backend validation messages", () => {
    const result = normalizeAuthFailure(
      {
        error: {
          message: "Password must be at least 8 characters long",
        },
      },
      "register",
    );

    expect(result.message).toBe("Password must be at least 8 characters long");
  });

  it("removes Convex technical prefixes", () => {
    const result = normalizeAuthFailure(
      {
        message:
          "[CONVEX M(users:syncCurrentUser)] [Request ID: abc123] Server Error Uncaught Error: Password too short for policy",
      },
      "register",
    );

    expect(result.message).toBe("Password too short for policy");
  });

  it("truncates very long backend messages", () => {
    const longMessage = "A".repeat(280);
    const result = normalizeAuthFailure({ message: longMessage }, "register");

    expect(result.message.length).toBeLessThanOrEqual(140);
    expect(result.message.endsWith("...")).toBe(true);
  });

  it("keeps network fallback message for connectivity failures", () => {
    const result = normalizeAuthFailure({ message: "Failed to fetch" }, "login");

    expect(result.message).toBe(
      "Network issue while contacting authentication services. Check your connection and retry.",
    );
  });
});
