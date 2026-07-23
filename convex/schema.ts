import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    name: v.string(),
    email: v.string(),
    role: v.union(v.literal("admin"), v.literal("learner")),
  }).index("by_clerkId", ["clerkId"]),

  courses: defineTable({
    title: v.string(),
    description: v.string(),
    coverImageUrl: v.optional(v.string()),
    createdBy: v.id("users"),
    published: v.boolean(),
  }).index("by_createdBy", ["createdBy"]),

  modules: defineTable({
    courseId: v.id("courses"),
    title: v.string(),
    youtubeVideoId: v.string(),
    thumbnailUrl: v.optional(v.string()),
    duration: v.optional(v.number()),
    order: v.number(),
  }).index("by_course", ["courseId"]),

  enrollments: defineTable({
    userId: v.id("users"),
    courseId: v.id("courses"),
    enrolledAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_course", ["courseId"])
    .index("by_user_course", ["userId", "courseId"]),

  progress: defineTable({
    userId: v.id("users"),
    moduleId: v.id("modules"),
    completed: v.boolean(),
    completedAt: v.optional(v.number()),
  })
    .index("by_user", ["userId"])
    .index("by_user_module", ["userId", "moduleId"]),

  quizzes: defineTable({
    moduleId: v.id("modules"),
    questions: v.array(
      v.object({
        question: v.string(),
        options: v.array(v.string()),
        correctIndex: v.number(),
      })
    ),
  }).index("by_module", ["moduleId"]),
});
