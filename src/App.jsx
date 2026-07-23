import React from "react";
import { Routes, Route } from "react-router-dom";
import { SignedIn, SignedOut, RedirectToSignIn } from "@clerk/clerk-react";
import Navbar from "./components/Navbar.jsx";
import Home from "./pages/Home.jsx";
import CourseDetail from "./pages/CourseDetail.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AdminCourseManage from "./pages/AdminCourseManage.jsx";
import SignInPage from "./pages/SignInPage.jsx";
import SignUpPage from "./pages/SignUpPage.jsx";
import RequireAdmin from "./components/RequireAdmin.jsx";
import { useSyncUser } from "./hooks/useSyncUser.js";

function Protected({ children }) {
  return (
    <>
      <SignedIn>{children}</SignedIn>
      <SignedOut>
        <RedirectToSignIn />
      </SignedOut>
    </>
  );
}

export default function App() {
  // Keeps the Convex `users` table in sync with Clerk for every signed-in
  // session. Safe to call even on public pages (it no-ops when signed out).
  useSyncUser();

  return (
    <div>
      <Navbar />
      <main className="container" style={{ paddingTop: 32, paddingBottom: 64 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/sign-in/*" element={<SignInPage />} />
          <Route path="/sign-up/*" element={<SignUpPage />} />
          <Route
            path="/courses/:courseId"
            element={
              <Protected>
                <CourseDetail />
              </Protected>
            }
          />
          <Route
            path="/admin"
            element={
              <Protected>
                <RequireAdmin>
                  <AdminDashboard />
                </RequireAdmin>
              </Protected>
            }
          />
          <Route
            path="/admin/courses/:courseId"
            element={
              <Protected>
                <RequireAdmin>
                  <AdminCourseManage />
                </RequireAdmin>
              </Protected>
            }
          />
        </Routes>
      </main>
    </div>
  );
}
