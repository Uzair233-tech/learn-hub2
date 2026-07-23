import React from "react";

function formatDuration(seconds) {
  if (!seconds) return "";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function ModuleList({ modules, activeModuleId, completedModuleIds, onSelect }) {
  const completedSet = new Set(completedModuleIds || []);

  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 6 }}>
      {modules.map((m, i) => {
        const isActive = m._id === activeModuleId;
        const isDone = completedSet.has(m._id);
        return (
          <li key={m._id}>
            <button
              onClick={() => onSelect(m)}
              style={{
                width: "100%",
                textAlign: "left",
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 12px",
                borderRadius: 8,
                border: "1px solid",
                borderColor: isActive ? "var(--color-accent)" : "var(--color-border)",
                background: isActive ? "#fbf1de" : "var(--color-surface)",
                cursor: "pointer",
              }}
            >
              <span
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 11,
                  fontWeight: 700,
                  flexShrink: 0,
                  background: isDone ? "var(--color-success)" : "var(--color-bg)",
                  color: isDone ? "white" : "var(--color-muted)",
                  border: isDone ? "none" : "1px solid var(--color-border)",
                }}
              >
                {isDone ? "✓" : i + 1}
              </span>
              <span style={{ flex: 1, fontSize: 14 }}>{m.title}</span>
              {m.duration ? (
                <span className="muted" style={{ fontSize: 12 }}>
                  {formatDuration(m.duration)}
                </span>
              ) : null}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
