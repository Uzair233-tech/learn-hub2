import React from "react";
import { Link } from "react-router-dom";
import { SignedIn, SignedOut, UserButton } from "@clerk/clerk-react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

// Note: the actual Clerk -> Convex sync happens once, in App.jsx via
// useSyncUser(). This component only reads the resulting user doc, so
// we don't fire a second, duplicate sync mutation on every render.
export default function Navbar() {
  const convexUser = useQuery(api.users.getCurrent);

  return (
    <header
      style={{
        borderBottom: "1px solid var(--color-border)",
        background: "var(--color-surface)",
      }}
    >
      <div
        className="container"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 64,
        }}
      >
        <Link to="/" style={{ textDecoration: "none" }}>
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 600,
              fontSize: 22,
              color: "var(--color-ink)",
            }}
          >
            Learn<span style={{ color: "var(--color-accent)" }}>Hub</span>
          </span>
        </Link>

        <nav style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Link to="/" style={{ textDecoration: "none", fontSize: 14, fontWeight: 500 }}>
            Courses
          </Link>

          {convexUser?.role === "admin" && (
            <Link to="/admin" style={{ textDecoration: "none", fontSize: 14, fontWeight: 500 }}>
              Admin
            </Link>
          )}

          <SignedIn>
            <UserButton afterSignOutUrl="/" />
          </SignedIn>
          <SignedOut>
            <Link to="/sign-in" className="btn btn-primary" style={{ textDecoration: "none" }}>
              Sign in
            </Link>
          </SignedOut>
        </nav>
      </div>
    </header>
  );
}
