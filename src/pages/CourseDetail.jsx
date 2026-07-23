import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import VideoPlayer from "../components/VideoPlayer.jsx";
import ModuleList from "../components/ModuleList.jsx";
import ProgressBar from "../components/ProgressBar.jsx";
import QuizPanel from "../components/QuizPanel.jsx";

export default function CourseDetail() {
  const { courseId } = useParams();
  const course = useQuery(api.courses.get, { courseId });
  const modules = useQuery(api.modules.listByCourse, { courseId });
  const isEnrolled = useQuery(api.enrollments.isEnrolled, { courseId });
  const progress = useQuery(api.progress.courseProgress, { courseId });

  const enroll = useMutation(api.enrollments.enroll);
  const markComplete = useMutation(api.progress.markComplete);

  const [activeModuleId, setActiveModuleId] = useState(null);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    if (modules && modules.length > 0 && !activeModuleId) {
      setActiveModuleId(modules[0]._id);
    }
  }, [modules, activeModuleId]);

  if (course === undefined || modules === undefined) {
    return <p className="muted">Loading course...</p>;
  }

  if (!course) {
    return (
      <div className="empty-state">
        <h2>Course not found</h2>
      </div>
    );
  }

  const activeModule = modules.find((m) => m._id === activeModuleId) || modules[0];

  async function handleEnroll() {
    setEnrolling(true);
    try {
      await enroll({ courseId });
    } finally {
      setEnrolling(false);
    }
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 28 }}>{course.title}</h1>
        <p className="muted" style={{ maxWidth: 640 }}>
          {course.description}
        </p>

        {!isEnrolled && (
          <button className="btn btn-accent" onClick={handleEnroll} disabled={enrolling}>
            {enrolling ? "Enrolling..." : "Enroll in this course"}
          </button>
        )}

        {isEnrolled && progress && (
          <div style={{ maxWidth: 340, marginTop: 8 }}>
            <ProgressBar percent={progress.percent} label="Your progress" />
          </div>
        )}
      </div>

      {modules.length === 0 ? (
        <div className="empty-state">
          <h2>No modules yet</h2>
          <p>The admin hasn't added any lessons to this course yet.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 24, alignItems: "start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <VideoPlayer youtubeVideoId={activeModule?.youtubeVideoId} title={activeModule?.title} />
            <h3 style={{ fontSize: 18 }}>{activeModule?.title}</h3>

            {isEnrolled ? (
              <button
                className="btn btn-primary"
                style={{ alignSelf: "flex-start" }}
                onClick={() => markComplete({ moduleId: activeModule._id })}
                disabled={progress?.completedModuleIds?.includes(activeModule?._id)}
              >
                {progress?.completedModuleIds?.includes(activeModule?._id)
                  ? "Completed ✓"
                  : "Mark as complete"}
              </button>
            ) : (
              <p className="muted" style={{ fontSize: 14 }}>
                Enroll to track your progress and unlock quizzes.
              </p>
            )}

            {isEnrolled && activeModule && <QuizPanel moduleId={activeModule._id} />}
          </div>

          <div className="card" style={{ padding: 16 }}>
            <h3 style={{ fontSize: 14, textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--color-muted)" }}>
              Modules
            </h3>
            <ModuleList
              modules={modules}
              activeModuleId={activeModule?._id}
              completedModuleIds={progress?.completedModuleIds}
              onSelect={(m) => setActiveModuleId(m._id)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
