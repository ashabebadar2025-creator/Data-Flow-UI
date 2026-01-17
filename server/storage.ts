import { db } from "./db";
import { 
  plugins, versions, feedback, users,
  type Plugin, type InsertPlugin, type UpdatePluginRequest,
  type Version, type InsertVersion,
  type Feedback, type InsertFeedback,
  type PluginWithDetails,
  type User
} from "@shared/schema";
import { eq, desc, ilike, or, and } from "drizzle-orm";
import { authStorage } from "./replit_integrations/auth/storage";

export interface IStorage {
  // Plugins
  getPlugins(params?: { category?: string; search?: string }): Promise<PluginWithDetails[]>;
  getPluginBySlug(slug: string): Promise<PluginWithDetails | undefined>;
  getPluginById(id: number): Promise<PluginWithDetails | undefined>;
  createPlugin(plugin: InsertPlugin, authorId: string): Promise<Plugin>;
  updatePlugin(id: number, update: UpdatePluginRequest): Promise<Plugin | undefined>;
  deletePlugin(id: number): Promise<void>;

  // Versions
  getVersions(pluginId: number): Promise<Version[]>;
  createVersion(version: InsertVersion): Promise<Version>;

  // Feedback
  getFeedback(params?: { pluginId?: number; type?: string }): Promise<(Feedback & { user: User })[]>;
  createFeedback(feedback: InsertFeedback, userId: string): Promise<Feedback>;
  deleteFeedback(id: number): Promise<void>;
  
  // Re-export auth storage
  getUser(id: string): Promise<User | undefined>;
}

export class DatabaseStorage implements IStorage {
  // === Plugins ===
  
  async getPlugins(params?: { category?: string; search?: string }): Promise<PluginWithDetails[]> {
    let conditions = undefined;
    
    if (params?.category || params?.search) {
      const filters = [];
      if (params.category) filters.push(eq(plugins.category, params.category));
      if (params.search) {
        filters.push(or(
          ilike(plugins.name, `%${params.search}%`),
          ilike(plugins.description, `%${params.search}%`)
        ));
      }
      conditions = and(...filters);
    }

    const rows = await db.query.plugins.findMany({
      where: conditions,
      with: {
        author: true,
        versions: {
          orderBy: [desc(versions.createdAt)],
          limit: 1
        }
      },
      orderBy: [desc(plugins.createdAt)]
    });

    return rows as PluginWithDetails[];
  }

  async getPluginBySlug(slug: string): Promise<PluginWithDetails | undefined> {
    const row = await db.query.plugins.findFirst({
      where: eq(plugins.slug, slug),
      with: {
        author: true,
        versions: {
          orderBy: [desc(versions.createdAt)]
        }
      }
    });
    return row as PluginWithDetails | undefined;
  }

  async getPluginById(id: number): Promise<PluginWithDetails | undefined> {
    const row = await db.query.plugins.findFirst({
      where: eq(plugins.id, id),
      with: {
        author: true,
        versions: {
          orderBy: [desc(versions.createdAt)]
        }
      }
    });
    return row as PluginWithDetails | undefined;
  }

  async createPlugin(insertPlugin: InsertPlugin, authorId: string): Promise<Plugin> {
    const [plugin] = await db
      .insert(plugins)
      .values({ ...insertPlugin, authorId })
      .returning();
    return plugin;
  }

  async updatePlugin(id: number, update: UpdatePluginRequest): Promise<Plugin | undefined> {
    const [plugin] = await db
      .update(plugins)
      .set({ ...update, updatedAt: new Date() })
      .where(eq(plugins.id, id))
      .returning();
    return plugin;
  }

  async deletePlugin(id: number): Promise<void> {
    await db.delete(plugins).where(eq(plugins.id, id));
  }

  // === Versions ===

  async getVersions(pluginId: number): Promise<Version[]> {
    return await db.select()
      .from(versions)
      .where(eq(versions.pluginId, pluginId))
      .orderBy(desc(versions.createdAt));
  }

  async createVersion(insertVersion: InsertVersion): Promise<Version> {
    const [version] = await db
      .insert(versions)
      .values(insertVersion)
      .returning();
    return version;
  }

  // === Feedback ===

  async getFeedback(params?: { pluginId?: number; type?: string }): Promise<(Feedback & { user: User })[]> {
    let conditions = undefined;
    if (params?.pluginId || params?.type) {
      const filters = [];
      if (params.pluginId) filters.push(eq(feedback.pluginId, params.pluginId));
      if (params.type) filters.push(eq(feedback.type, params.type as any));
      conditions = and(...filters);
    }

    const rows = await db.query.feedback.findMany({
      where: conditions,
      with: {
        user: true
      },
      orderBy: [desc(feedback.createdAt)]
    });

    return rows as (Feedback & { user: User })[];
  }

  async createFeedback(insertFeedback: InsertFeedback, userId: string): Promise<Feedback> {
    const [item] = await db
      .insert(feedback)
      .values({ ...insertFeedback, userId })
      .returning();
    return item;
  }

  async deleteFeedback(id: number): Promise<void> {
    await db.delete(feedback).where(eq(feedback.id, id));
  }

  // === Auth (Delegated) ===
  
  async getUser(id: string): Promise<User | undefined> {
    return authStorage.getUser(id);
  }
}

export const storage = new DatabaseStorage();
