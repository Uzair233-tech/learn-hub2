import React from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export default function RequireAdmin({ children }) {
  const user = useQuery(api.users.getCurrent);

  if (user === undefined) {
    return <p className="muted">Loading...</p>;
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="empty-state">
        <h2>Admins only</h2>
        <p>You don't have access to this page.</p>
      </div>
    );
  }

  return children;
}
