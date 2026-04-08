import { query } from "./_generated/server";
import { v } from "convex/values";

export const ping = query({
  args: {},
  handler: async () => {
    return {
      status: "ok",
      now: Date.now(),
    };
  },
});

export const validateClient = query({
  args: {
    appVersion: v.string(),
  },
  handler: async (_ctx, args) => {
    return {
      status: "ok",
      appVersion: args.appVersion,
    };
  },
});
