import React from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import CourseCard from "../components/CourseCard.jsx";

export default function Home() {
  const courses = useQuery(api.courses.list);

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 34 }}>Learn something new</h1>
        <p className="muted" style={{ fontSize: 16 }}>
          Curated video courses, organized into bite-sized modules.
        </p>
      </div>

      {courses === undefined && <p className="muted">Loading courses...</p>}

      {courses && courses.length === 0 && (
        <div className="empty-state">
          <h2>No courses yet</h2>
          <p>Check back soon — new courses are on the way.</p>
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
          gap: 20,
        }}
      >
        {courses?.map((course) => (
          <CourseCard key={course._id} course={course} />
        ))}
      </div>
    </div>
  );
}
