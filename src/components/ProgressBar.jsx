import React from "react";

export default function ProgressBar({ percent, label }) {
  return (
    <div>
      {label && (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 13,
            marginBottom: 6,
            color: "var(--color-ink-soft)",
          }}
        >
          <span>{label}</span>
          <span>{percent}%</span>
        </div>
      )}
      <div
        style={{
          height: 8,
          borderRadius: 999,
          background: "var(--color-bg)",
          border: "1px solid var(--color-border)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${percent}%`,
            background: "var(--color-accent)",
            transition: "width 0.3s ease",
          }}
        />
      </div>
    </div>
  );
}
