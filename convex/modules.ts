import { action, internalMutation, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { internal, api } from "./_generated/api";
import { requireAdmin } from "./model";
import { extractVideoId, fetchYoutubeMetadata } from "./youtubeHelpers";

export const listByCourse = query({
  args: { courseId: v.id("courses") },
  handler: async (ctx, { courseId }) => {
    const modules = await ctx.db
      .query("modules")
      .withIndex("by_course", (q) => q.eq("courseId", courseId))
      .collect();
    return modules.sort((a, b) => a.order - b.order);
  },
});

export const get = query({
  args: { moduleId: v.id("modules") },
  handler: async (ctx, { moduleId }) => {
    return await ctx.db.get(moduleId);
  },
});

/**
 * Admin-only action: takes a pasted YouTube URL, calls the YouTube Data API
 * to fetch title/thumbnail/duration, then inserts the module.
 * This must be an `action` (not a `mutation`) because only actions are
 * allowed to make outbound network requests (the YouTube API call).
 */
export const create = action({
  args: {
    courseId: v.id("courses"),
    youtubeUrl: v.string(),
  },
  handler: async (ctx, { courseId, youtubeUrl }) => {
    const user = await ctx.runQuery(api.users.getCurrent);
    if (!user || user.role !== "admin") {
      throw new Error("Admin access required.");
    }

    const videoId = extractVideoId(youtubeUrl);
    if (!videoId) {
      throw new Error("Couldn't find a valid YouTube video ID in that URL.");
    }

    const metadata = await fetchYoutubeMetadata(videoId);

    const moduleId = await ctx.runMutation(internal.modules.insertModule, {
      courseId,
      title: metadata.title,
      youtubeVideoId: videoId,
      thumbnailUrl: metadata.thumbnailUrl,
      duration: metadata.duration,
    });

    return moduleId;
  },
});

export const insertModule = internalMutation({
  args: {
    courseId: v.id("courses"),
    title: v.string(),
    youtubeVideoId: v.string(),
    thumbnailUrl: v.optional(v.string()),
    duration: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("modules")
      .withIndex("by_course", (q) => q.eq("courseId", args.courseId))
      .collect();
    const nextOrder = existing.length;

    return await ctx.db.insert("modules", { ...args, order: nextOrder });
  },
});

export const reorder = mutation({
  args: {
    moduleId: v.id("modules"),
    newOrder: v.number(),
  },
  handler: async (ctx, { moduleId, newOrder }) => {
    await requireAdmin(ctx);
    await ctx.db.patch(moduleId, { order: newOrder });
  },
});

export const remove = mutation({
  args: { moduleId: v.id("modules") },
  handler: async (ctx, { moduleId }) => {
    await requireAdmin(ctx);
    await ctx.db.delete(moduleId);
  },
});
