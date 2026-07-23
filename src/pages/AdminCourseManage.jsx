import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";

export default function AdminCourseManage() {
  const { courseId } = useParams();
  const course = useQuery(api.courses.get, { courseId });
  const modules = useQuery(api.modules.listByCourse, { courseId });
  const learnerProgress = useQuery(api.courses.learnerProgress, { courseId });

  const updateCourse = useMutation(api.courses.update);
  const removeCourse = useMutation(api.courses.remove);
  const removeModule = useMutation(api.modules.remove);
  const createModule = useAction(api.modules.create);

  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [addingModule, setAddingModule] = useState(false);
  const [moduleError, setModuleError] = useState("");

  if (course === undefined || modules === undefined) {
    return <p className="muted">Loading...</p>;
  }
  if (!course) {
    return <div className="empty-state"><h2>Course not found</h2></div>;
  }

  async function handleAddModule(e) {
    e.preventDefault();
    if (!youtubeUrl.trim()) return;
    setAddingModule(true);
    setModuleError("");
    try {
      await createModule({ courseId, youtubeUrl });
      setYoutubeUrl("");
    } catch (err) {
      setModuleError(err.message || "Couldn't add that video.");
    } finally {
      setAddingModule(false);
    }
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 28 }}>{course.title}</h1>
          <p className="muted">{course.description}</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            className="btn btn-outline"
            onClick={() => updateCourse({ courseId, published: !course.published })}
          >
            {course.published ? "Unpublish" : "Publish"}
          </button>
          <button
            className="btn btn-danger"
            onClick={() => {
              if (confirm("Delete this course and all its modules?")) {
                removeCourse({ courseId });
              }
            }}
          >
            Delete course
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 32, alignItems: "start" }}>
        <div>
          <h2 style={{ fontSize: 18 }}>Modules</h2>

          <form onSubmit={handleAddModule} style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            <input
              placeholder="Paste a YouTube video URL"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
            />
            <button className="btn btn-accent" type="submit" disabled={addingModule}>
              {addingModule ? "Adding..." : "Add"}
            </button>
          </form>
          {moduleError && <div className="error-banner">{moduleError}</div>}

          {modules.length === 0 && <p className="muted">No modules yet — paste a YouTube link above.</p>}

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {modules.map((m, i) => (
              <div
                key={m._id}
                className="card"
                style={{ display: "flex", alignItems: "center", gap: 12, padding: 10 }}
              >
                {m.thumbnailUrl && (
                  <img
                    src={m.thumbnailUrl}
                    alt=""
                    style={{ width: 80, height: 45, objectFit: "cover", borderRadius: 6 }}
                  />
                )}
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>
                    {i + 1}. {m.title}
                  </div>
                </div>
                <button
                  className="btn btn-danger"
                  style={{ padding: "6px 10px", fontSize: 12 }}
                  onClick={() => removeModule({ moduleId: m._id })}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 style={{ fontSize: 18 }}>Learner progress</h2>
          {learnerProgress === undefined && <p className="muted">Loading...</p>}
          {learnerProgress && learnerProgress.length === 0 && (
            <p className="muted">No learners enrolled yet.</p>
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {learnerProgress?.map((row) => (
              <div key={row.userId} className="card" style={{ padding: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                  <strong>{row.name}</strong>
                  <span className="muted">
                    {row.completedCount}/{row.totalModules} ({row.percent}%)
                  </span>
                </div>
                <span className="muted" style={{ fontSize: 12 }}>
                  {row.email}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
