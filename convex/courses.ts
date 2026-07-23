import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin, requireUser, getCurrentUser } from "./model";

/** List courses. Learners see published only; admins see everything. */
export const list = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    const all = await ctx.db.query("courses").order("desc").collect();
    if (user?.role === "admin") return all;
    return all.filter((c) => c.published);
  },
});

export const get = query({
  args: { courseId: v.id("courses") },
  handler: async (ctx, { courseId }) => {
    return await ctx.db.get(courseId);
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    coverImageUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx);
    return await ctx.db.insert("courses", {
      ...args,
      createdBy: admin._id,
      published: false,
    });
  },
});

export const update = mutation({
  args: {
    courseId: v.id("courses"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    coverImageUrl: v.optional(v.string()),
    published: v.optional(v.boolean()),
  },
  handler: async (ctx, { courseId, ...patch }) => {
    await requireAdmin(ctx);
    await ctx.db.patch(courseId, patch);
  },
});

export const remove = mutation({
  args: { courseId: v.id("courses") },
  handler: async (ctx, { courseId }) => {
    await requireAdmin(ctx);

    const modules = await ctx.db
      .query("modules")
      .withIndex("by_course", (q) => q.eq("courseId", courseId))
      .collect();
    for (const m of modules) {
      await ctx.db.delete(m._id);
    }

    const enrollments = await ctx.db
      .query("enrollments")
      .withIndex("by_course", (q) => q.eq("courseId", courseId))
      .collect();
    for (const e of enrollments) {
      await ctx.db.delete(e._id);
    }

    await ctx.db.delete(courseId);
  },
});

/** Admin view: learners enrolled in a course + their completion % */
export const learnerProgress = query({
  args: { courseId: v.id("courses") },
  handler: async (ctx, { courseId }) => {
    await requireAdmin(ctx);

    const modules = await ctx.db
      .query("modules")
      .withIndex("by_course", (q) => q.eq("courseId", courseId))
      .collect();
    const totalModules = modules.length;

    const enrollments = await ctx.db
      .query("enrollments")
      .withIndex("by_course", (q) => q.eq("courseId", courseId))
      .collect();

    const rows = [];
    for (const e of enrollments) {
      const user = await ctx.db.get(e.userId);
      const progressRows = await ctx.db
        .query("progress")
        .withIndex("by_user", (q) => q.eq("userId", e.userId))
        .collect();
      const moduleIds = new Set(modules.map((m) => m._id));
      const completedCount = progressRows.filter(
        (p) => p.completed && moduleIds.has(p.moduleId)
      ).length;

      rows.push({
        userId: e.userId,
        name: user?.name ?? "Unknown",
        email: user?.email ?? "",
        completedCount,
        totalModules,
        percent: totalModules === 0 ? 0 : Math.round((completedCount / totalModules) * 100),
      });
    }
    return rows;
  },
});
