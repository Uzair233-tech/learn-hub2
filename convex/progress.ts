import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { requireUser } from "./model";

export const markComplete = mutation({
  args: { moduleId: v.id("modules") },
  handler: async (ctx, { moduleId }) => {
    const user = await requireUser(ctx);

    const existing = await ctx.db
      .query("progress")
      .withIndex("by_user_module", (q) =>
        q.eq("userId", user._id).eq("moduleId", moduleId)
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, { completed: true, completedAt: Date.now() });
    } else {
      await ctx.db.insert("progress", {
        userId: user._id,
        moduleId,
        completed: true,
        completedAt: Date.now(),
      });
    }

    // Check whether this completion finished the whole course; if so,
    // send a completion email (fire-and-forget action).
    const mod = await ctx.db.get(moduleId);
    if (!mod) return;

    const courseModules = await ctx.db
      .query("modules")
      .withIndex("by_course", (q) => q.eq("courseId", mod.courseId))
      .collect();

    const userProgress = await ctx.db
      .query("progress")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();

    const completedIds = new Set(
      userProgress.filter((p) => p.completed).map((p) => p.moduleId)
    );
    const allDone = courseModules.every((m) => completedIds.has(m._id));

    if (allDone && courseModules.length > 0) {
      const course = await ctx.db.get(mod.courseId);
      if (course) {
        await ctx.scheduler.runAfter(0, internal.emails.sendCompletionEmail, {
          toEmail: user.email,
          toName: user.name,
          courseTitle: course.title,
        });
      }
    }
  },
});

export const courseProgress = query({
  args: { courseId: v.id("courses") },
  handler: async (ctx, { courseId }) => {
    const user = await requireUser(ctx);

    const modules = await ctx.db
      .query("modules")
      .withIndex("by_course", (q) => q.eq("courseId", courseId))
      .collect();

    const userProgress = await ctx.db
      .query("progress")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();

    const completedIds = new Set(
      userProgress.filter((p) => p.completed).map((p) => p.moduleId)
    );
    const completedCount = modules.filter((m) => completedIds.has(m._id)).length;

    return {
      total: modules.length,
      completed: completedCount,
      percent: modules.length === 0 ? 0 : Math.round((completedCount / modules.length) * 100),
      completedModuleIds: modules.filter((m) => completedIds.has(m._id)).map((m) => m._id),
    };
  },
});
