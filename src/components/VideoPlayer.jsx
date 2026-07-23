import React from "react";

export default function VideoPlayer({ youtubeVideoId, title }) {
  if (!youtubeVideoId) return null;

  return (
    <div
      style={{
        position: "relative",
        paddingTop: "56.25%",
        borderRadius: "var(--radius)",
        overflow: "hidden",
        background: "#000",
      }}
    >
      <iframe
        src={`https://www.youtube.com/embed/${youtubeVideoId}`}
        title={title || "Module video"}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          border: "none",
        }}
      />
    </div>
  );
}
