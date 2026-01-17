import { pgTable, text, serial, integer, boolean, timestamp, jsonb, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";
import { relations } from "drizzle-orm";

// Export auth models so they are available
export * from "./models/auth";

// === TABLE DEFINITIONS ===

// Categories for plugins
export const pluginCategories = [
  "Gameplay",
  "Admin",
  "Economy",
  "World Management",
  "Chat",
  "Security",
  "Miscellaneous",
] as const;

export const plugins = pgTable("plugins", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  shortDescription: text("short_description").notNull(),
  description: text("description").notNull(), // Markdown supported
  category: text("category", { enum: pluginCategories }).notNull(),
  imageUrl: text("image_url").notNull(),
  authorId: text("author_id").notNull(), // FK to users.id
  isPublished: boolean("is_published").default(false),
  docs: text("docs"), // Plugin documentation
  commands: jsonb("commands"), // List of commands and permissions
  installation: text("installation"), // Installation guide
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const versions = pgTable("versions", {
  id: serial("id").primaryKey(),
  pluginId: integer("plugin_id").notNull(), // FK to plugins.id
  version: text("version").notNull(), // e.g., "1.0.0"
  minecraftVersion: text("minecraft_version").notNull(), // e.g., "1.20.4"
  changelog: text("changelog"), // Markdown supported
  downloadUrl: text("download_url").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const feedbackTypes = ["REVIEW", "BUG", "SUGGESTION"] as const;

export const feedback = pgTable("feedback", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(), // FK to users.id
  pluginId: integer("plugin_id"), // Optional: can be site-wide feedback
  rating: integer("rating"), // 1-5, only relevant for REVIEWS
  type: text("type", { enum: feedbackTypes }).notNull(),
  message: text("message").notNull(),
  isResolved: boolean("is_resolved").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Additional static pages content (optional, for admin editing)
export const pages = pgTable("pages", {
  id: varchar("id").primaryKey(), // e.g., 'legal', 'privacy', 'docs'
  title: text("title").notNull(),
  content: text("content").notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// === RELATIONS ===

export const usersRelations = relations(users, ({ many }) => ({
  plugins: many(plugins),
  feedback: many(feedback),
}));

export const pluginsRelations = relations(plugins, ({ one, many }) => ({
  author: one(users, {
    fields: [plugins.authorId],
    references: [users.id],
  }),
  versions: many(versions),
  feedback: many(feedback),
}));

export const versionsRelations = relations(versions, ({ one }) => ({
  plugin: one(plugins, {
    fields: [versions.pluginId],
    references: [plugins.id],
  }),
}));

export const feedbackRelations = relations(feedback, ({ one }) => ({
  user: one(users, {
    fields: [feedback.userId],
    references: [users.id],
  }),
  plugin: one(plugins, {
    fields: [feedback.pluginId],
    references: [plugins.id],
  }),
}));

// === ZOD SCHEMAS ===

export const insertPluginSchema = createInsertSchema(plugins).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  authorId: true // set by backend
});

export const insertVersionSchema = createInsertSchema(versions).omit({ 
  id: true, 
  createdAt: true 
});

export const insertFeedbackSchema = createInsertSchema(feedback).omit({ 
  id: true, 
  createdAt: true, 
  userId: true, // set by backend
  isResolved: true
});

// === EXPLICIT API CONTRACT TYPES ===

export type Plugin = typeof plugins.$inferSelect;
export type InsertPlugin = z.infer<typeof insertPluginSchema>;

export type Version = typeof versions.$inferSelect;
export type InsertVersion = z.infer<typeof insertVersionSchema>;

export type Feedback = typeof feedback.$inferSelect;
export type InsertFeedback = z.infer<typeof insertFeedbackSchema>;

// Detailed plugin response with author and versions
export type PluginWithDetails = Plugin & {
  author: typeof users.$inferSelect;
  versions?: Version[];
  feedback?: Feedback[];
};

export type CreatePluginRequest = InsertPlugin;
export type UpdatePluginRequest = Partial<InsertPlugin>;
export type CreateVersionRequest = InsertVersion;
export type CreateFeedbackRequest = InsertFeedback;

export type PluginListResponse = PluginWithDetails[];
export type PluginResponse = PluginWithDetails;
export type VersionListResponse = Version[];
export type FeedbackListResponse = (Feedback & { user: typeof users.$inferSelect })[];

export interface PluginQueryParams {
  category?: string;
  search?: string;
}
