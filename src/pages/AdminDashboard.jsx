import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";

export default function AdminDashboard() {
  const courses = useQuery(api.courses.list);
  const createCourse = useMutation(api.courses.create);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  async function handleCreate(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setCreating(true);
    setError("");
    try {
      await createCourse({ title, description, coverImageUrl: coverImageUrl || undefined });
      setTitle("");
      setDescription("");
      setCoverImageUrl("");
    } catch (err) {
      setError(err.message || "Couldn't create the course.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div>
      <h1 style={{ fontSize: 28, marginBottom: 24 }}>Admin dashboard</h1>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 32, alignItems: "start" }}>
        <div className="card" style={{ padding: 20 }}>
          <h2 style={{ fontSize: 18 }}>New course</h2>
          <form onSubmit={handleCreate}>
            <div className="field">
              <label htmlFor="title">Title</label>
              <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="field">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="cover">Cover image URL (optional)</label>
              <input
                id="cover"
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
                placeholder="https://..."
              />
            </div>
            {error && <div className="error-banner">{error}</div>}
            <button className="btn btn-accent" type="submit" disabled={creating}>
              {creating ? "Creating..." : "Create course"}
            </button>
          </form>
        </div>

        <div>
          <h2 style={{ fontSize: 18, marginBottom: 12 }}>Your courses</h2>
          {courses === undefined && <p className="muted">Loading...</p>}
          {courses && courses.length === 0 && <p className="muted">No courses yet — create your first one.</p>}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {courses?.map((c) => (
              <Link
                key={c._id}
                to={`/admin/courses/${c._id}`}
                className="card"
                style={{
                  padding: 14,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  textDecoration: "none",
                  color: "inherit",
                }}
              >
                <div>
                  <strong>{c.title}</strong>{" "}
                  {!c.published && <span className="badge">Draft</span>}
                </div>
                <span className="muted" style={{ fontSize: 13 }}>
                  Manage →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
