import { action, internalMutation, query } from "./_generated/server";
import { v } from "convex/values";
import { internal, api } from "./_generated/api";
import { requireUser } from "./model";

export const getForModule = query({
  args: { moduleId: v.id("modules") },
  handler: async (ctx, { moduleId }) => {
    return await ctx.db
      .query("quizzes")
      .withIndex("by_module", (q) => q.eq("moduleId", moduleId))
      .unique();
  },
});

/**
 * Generates a 3-5 question multiple-choice quiz from a module's title
 * using the Gemini API, then stores it. Learner-triggered (any signed-in,
 * enrolled user can generate a quiz for a module they're studying).
 */
export const generate = action({
  args: { moduleId: v.id("modules") },
  handler: async (ctx, { moduleId }) => {
    const user = await ctx.runQuery(api.users.getCurrent);
    if (!user) throw new Error("Not authenticated.");

    const mod = await ctx.runQuery(api.modules.get, { moduleId });
    if (!mod) throw new Error("Module not found.");

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error(
        "GEMINI_API_KEY is not set. Run `npx convex env set GEMINI_API_KEY <key>`."
      );
    }

    const prompt = `Create a short multiple-choice quiz (3 to 5 questions) to test understanding of a lesson video titled "${mod.title}". Return ONLY valid JSON, no markdown fences, no commentary, matching exactly this shape:
{"questions":[{"question":"string","options":["string","string","string","string"],"correctIndex":0}]}`;

    console.log("API key exists:", !!apiKey);
    console.log("API key prefix:", apiKey?.slice(0, 8));
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    if (!res.ok) {
  const error = await res.text();
  throw new Error(
    `Gemini API request failed: ${res.status}\n${error}`
  );
}

    const data = await res.json();
    const rawText: string = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    const cleaned = rawText.replace(/```json|```/g, "").trim();

    let parsed: { questions: { question: string; options: string[]; correctIndex: number }[] };
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      throw new Error("Gemini returned a response that couldn't be parsed as quiz JSON.");
    }

    const quizId = await ctx.runMutation(internal.quizzes.storeQuiz, {
      moduleId,
      questions: parsed.questions,
    });

    return quizId;
  },
});

export const storeQuiz = internalMutation({
  args: {
    moduleId: v.id("modules"),
    questions: v.array(
      v.object({
        question: v.string(),
        options: v.array(v.string()),
        correctIndex: v.number(),
      })
    ),
  },
  handler: async (ctx, { moduleId, questions }) => {
    const existing = await ctx.db
      .query("quizzes")
      .withIndex("by_module", (q) => q.eq("moduleId", moduleId))
      .unique();
    if (existing) {
      await ctx.db.patch(existing._id, { questions });
      return existing._id;
    }
    return await ctx.db.insert("quizzes", { moduleId, questions });
  },
});
