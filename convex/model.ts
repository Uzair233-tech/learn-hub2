import { QueryCtx, MutationCtx } from "./_generated/server";

/**
 * Looks up the calling user's row in the `users` table based on their
 * verified Clerk identity. Returns null if not authenticated or not
 * yet synced (e.g. first request right after sign-up).
 */
export async function getCurrentUser(ctx: QueryCtx | MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return null;

  const user = await ctx.db
    .query("users")
    .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
    .unique();

  return user;
}

/** Throws if there is no authenticated + synced user. */
export async function requireUser(ctx: QueryCtx | MutationCtx) {
  const user = await getCurrentUser(ctx);
  if (!user) {
    throw new Error("Not authenticated. Please sign in.");
  }
  return user;
}

/** Throws unless the caller is an authenticated admin. */
export async function requireAdmin(ctx: QueryCtx | MutationCtx) {
  const user = await requireUser(ctx);
  if (user.role !== "admin") {
    throw new Error("Admin access required.");
  }
  return user;
}
