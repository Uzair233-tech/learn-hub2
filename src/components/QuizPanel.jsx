import React, { useState } from "react";
import { useQuery, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";

export default function QuizPanel({ moduleId }) {
  const quiz = useQuery(api.quizzes.getForModule, { moduleId });
  const generate = useAction(api.quizzes.generate);
  const [generating, setGenerating] = useState(false);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  async function handleGenerate() {
    setGenerating(true);
    setError("");
    try {
      await generate({ moduleId });
    } catch (err) {
      setError(err.message || "Couldn't generate a quiz right now.");
    } finally {
      setGenerating(false);
    }
  }

  if (quiz === undefined) {
    return <p className="muted">Loading quiz...</p>;
  }

  if (!quiz) {
    return (
      <div className="card" style={{ padding: 20 }}>
        <h3 style={{ fontSize: 16 }}>Test your understanding</h3>
        <p className="muted" style={{ fontSize: 14 }}>
          Generate a short AI quiz based on this module.
        </p>
        {error && <div className="error-banner">{error}</div>}
        <button className="btn btn-accent" onClick={handleGenerate} disabled={generating}>
          {generating ? "Generating..." : "Generate quiz"}
        </button>
      </div>
    );
  }

  const score = quiz.questions.reduce(
    (acc, q, i) => acc + (answers[i] === q.correctIndex ? 1 : 0),
    0
  );

  return (
    <div className="card" style={{ padding: 20 }}>
      <h3 style={{ fontSize: 16 }}>Quick quiz</h3>
      {quiz.questions.map((q, qi) => (
        <div key={qi} style={{ marginBottom: 16 }}>
          <p style={{ fontWeight: 600, fontSize: 14, marginBottom: 8 }}>
            {qi + 1}. {q.question}
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {q.options.map((opt, oi) => {
              const selected = answers[qi] === oi;
              const isCorrect = submitted && oi === q.correctIndex;
              const isWrongPick = submitted && selected && oi !== q.correctIndex;
              return (
                <button
                  key={oi}
                  onClick={() => !submitted && setAnswers({ ...answers, [qi]: oi })}
                  className="btn-outline"
                  style={{
                    textAlign: "left",
                    borderRadius: 8,
                    padding: "8px 12px",
                    fontSize: 13,
                    cursor: submitted ? "default" : "pointer",
                    border: "1px solid var(--color-border)",
                    background: isCorrect
                      ? "#e4f3ea"
                      : isWrongPick
                      ? "#fbebe9"
                      : selected
                      ? "#fbf1de"
                      : "var(--color-surface)",
                  }}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      {!submitted ? (
        <button
          className="btn btn-primary"
          onClick={() => setSubmitted(true)}
          disabled={Object.keys(answers).length < quiz.questions.length}
        >
          Submit answers
        </button>
      ) : (
        <p style={{ fontWeight: 600 }}>
          You scored {score} / {quiz.questions.length}
        </p>
      )}
    </div>
  );
}
