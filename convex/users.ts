import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getCurrentUser } from "./model";

/**
 * Returns the current user's row (or null if not signed in / not synced yet).
 * The frontend calls this to decide whether to render admin vs learner UI.
 */
export const getCurrent = query({
  args: {},
  handler: async (ctx) => {
    return await getCurrentUser(ctx);
  },
});

/**
 * Creates or updates the `users` row for the signed-in Clerk user.
 * Called once on app load (see src/hooks/useSyncUser.js).
 * New users default to the "learner" role; promote to "admin" manually
 * in the Convex dashboard data table.
 */
export const syncFromClerk = mutation({
  args: {
    name: v.string(),
    email: v.string(),
  },
  handler: async (ctx, { name, email }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated.");
    }

    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (existing) {
      if (existing.name !== name || existing.email !== email) {
        await ctx.db.patch(existing._id, { name, email });
      }
      return existing._id;
    }

    return await ctx.db.insert("users", {
      clerkId: identity.subject,
      name,
      email,
      role: "learner",
    });
  },
});
