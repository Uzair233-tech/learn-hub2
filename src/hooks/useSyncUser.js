import { useEffect } from "react";
import { useUser } from "@clerk/clerk-react";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

/**
 * Ensures every signed-in Clerk user has a matching row in Convex's
 * `users` table. Runs once per session (re-runs only if name/email change).
 * Returns the live Convex user doc (or null/undefined while loading).
 *
 * Important: this waits on Convex's OWN auth state (`useConvexAuth`),
 * not just Clerk's `isSignedIn`. Clerk reports the user as signed in
 * slightly before Convex has finished exchanging the Clerk JWT for its
 * own session, so gating on Clerk alone causes a "Not authenticated"
 * error on the very first render after login.
 */
export function useSyncUser() {
  const { user } = useUser();
  const { isAuthenticated } = useConvexAuth();
  const syncFromClerk = useMutation(api.users.syncFromClerk);
  const convexUser = useQuery(api.users.getCurrent);

  useEffect(() => {
    if (isAuthenticated && user) {
      syncFromClerk({
        name: user.fullName || user.username || "Learner",
        email: user.primaryEmailAddress?.emailAddress || "",
      }).catch((err) => console.error("Failed to sync user:", err));
    }
  }, [isAuthenticated, user, syncFromClerk]);

  return convexUser;
}
