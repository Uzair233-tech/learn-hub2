import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { requireUser, requireAdmin } from "./model";

export const enroll = mutation({
  args: { courseId: v.id("courses") },
  handler: async (ctx, { courseId }) => {
    const user = await requireUser(ctx);

    const existing = await ctx.db
      .query("enrollments")
      .withIndex("by_user_course", (q) =>
        q.eq("userId", user._id).eq("courseId", courseId)
      )
      .unique();
    if (existing) return existing._id;

    const enrollmentId = await ctx.db.insert("enrollments", {
      userId: user._id,
      courseId,
      enrolledAt: Date.now(),
    });

    // Fire-and-forget email via Resend (runs as a separate action).
    const course = await ctx.db.get(courseId);
    if (course) {
      await ctx.scheduler.runAfter(0, internal.emails.sendEnrollmentEmail, {
        toEmail: user.email,
        toName: user.name,
        courseTitle: course.title,
      });
    }

    return enrollmentId;
  },
});

export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    const enrollments = await ctx.db
      .query("enrollments")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();

    const courses = [];
    for (const e of enrollments) {
      const course = await ctx.db.get(e.courseId);
      if (course) courses.push(course);
    }
    return courses;
  },
});

export const isEnrolled = query({
  args: { courseId: v.id("courses") },
  handler: async (ctx, { courseId }) => {
    const user = await requireUser(ctx);
    const existing = await ctx.db
      .query("enrollments")
      .withIndex("by_user_course", (q) =>
        q.eq("userId", user._id).eq("courseId", courseId)
      )
      .unique();
    return !!existing;
  },
});

export const listByCourse = query({
  args: { courseId: v.id("courses") },
  handler: async (ctx, { courseId }) => {
    await requireAdmin(ctx);
    return await ctx.db
      .query("enrollments")
      .withIndex("by_course", (q) => q.eq("courseId", courseId))
      .collect();
  },
});
