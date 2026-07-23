import React from "react";
import { Link } from "react-router-dom";

export default function CourseCard({ course }) {
  return (
    <Link to={`/courses/${course._id}`} style={{ textDecoration: "none", color: "inherit" }}>
      <div
        className="card"
        style={{
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          height: "100%",
        }}
      >
        <div
          style={{
            height: 140,
            background: course.coverImageUrl
              ? `url(${course.coverImageUrl}) center/cover`
              : "linear-gradient(135deg, #1b2a4a, #3d4f7a)",
          }}
        />
        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
          {!course.published && <span className="badge">Draft</span>}
          <h3 style={{ fontSize: 18 }}>{course.title}</h3>
          <p className="muted" style={{ fontSize: 14, margin: 0, flex: 1 }}>
            {course.description}
          </p>
        </div>
      </div>
    </Link>
  );
}
