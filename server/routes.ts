import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Setup Authentication
  await setupAuth(app);
  registerAuthRoutes(app);

  // === Plugins ===

  app.get(api.plugins.list.path, async (req, res) => {
    const category = req.query.category as string | undefined;
    const search = req.query.search as string | undefined;
    const plugins = await storage.getPlugins({ category, search });
    res.json(plugins);
  });

  app.get(api.plugins.get.path, async (req, res) => {
    const plugin = await storage.getPluginBySlug(req.params.slug);
    if (!plugin) {
      return res.status(404).json({ message: "Plugin not found" });
    }
    res.json(plugin);
  });

  app.post(api.plugins.create.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.plugins.create.input.parse(req.body);
      const user = req.user as any;
      const plugin = await storage.createPlugin(input, user.claims.sub);
      res.status(201).json(plugin);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.plugins.update.path, isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const input = api.plugins.update.input.parse(req.body);
      const updated = await storage.updatePlugin(id, input);
      if (!updated) {
        return res.status(404).json({ message: "Plugin not found" });
      }
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.plugins.delete.path, isAuthenticated, async (req, res) => {
    const id = parseInt(req.params.id);
    await storage.deletePlugin(id);
    res.status(204).send();
  });

  // === Versions ===

  app.post(api.versions.create.path, isAuthenticated, async (req, res) => {
    try {
      const pluginId = parseInt(req.params.pluginId);
      const input = api.versions.create.input.parse(req.body);
      
      const version = await storage.createVersion({
        ...input,
        pluginId
      });
      
      res.status(201).json(version);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // === Feedback ===

  app.get(api.feedback.list.path, async (req, res) => {
    const pluginId = req.query.pluginId ? parseInt(req.query.pluginId as string) : undefined;
    const type = req.query.type as string | undefined;
    const items = await storage.getFeedback({ pluginId, type });
    res.json(items);
  });

  app.post(api.feedback.create.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.feedback.create.input.parse(req.body);
      const user = req.user as any;
      const item = await storage.createFeedback(input, user.claims.sub);
      res.status(201).json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.feedback.delete.path, isAuthenticated, async (req, res) => {
    const id = parseInt(req.params.id);
    await storage.deleteFeedback(id);
    res.status(204).send();
  });

  // Seed data function
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existingPlugins = await storage.getPlugins();
  if (existingPlugins.length === 0) {
    // We need a user first. Replit Auth handles users, but for seeding 
    // we might need to manually insert one or just skip seeding if no users exist.
    // However, since we are using 'text' for authorId, we can use a placeholder
    // and just make sure it doesn't break anything. 
    // In a real app we'd wait for a real login, but for a demo we can create a system user.
    
    // Check if system user exists
    let systemUser = await storage.getUser("system-admin");
    if (!systemUser) {
      // Create a dummy system user for seeding
      // Note: We need to use 'upsertUser' from authStorage but accessed via storage if exposed,
      // or import authStorage directly. I'll import it.
      const { authStorage } = await import("./replit_integrations/auth/storage");
      systemUser = await authStorage.upsertUser({
        id: "system-admin",
        email: "admin@betterplugins.com",
        firstName: "System",
        lastName: "Admin",
        profileImageUrl: "https://github.com/shadcn.png"
      });
    }

    // Seed Plugins
    const betterSeason = await storage.createPlugin({
      name: "BetterSeason",
      slug: "better-season",
      shortDescription: "A dynamic seasons system that changes your world.",
      description: `# BetterSeason\n\nExperience Minecraft like never before with dynamic seasons!\n\n## Features\n- Real-time season changes\n- Visual effects for each season\n- Custom crop growth rates\n- Temperature system`,
      category: "Gameplay",
      imageUrl: "https://images.unsplash.com/photo-1542662565-7e4b66b5adaa?q=80&w=2938&auto=format&fit=crop",
      isPublished: true,
      // authorId set in function
    }, systemUser.id);

    await storage.createVersion({
      pluginId: betterSeason.id,
      version: "1.0.0",
      minecraftVersion: "1.20.4",
      changelog: "Initial release",
      downloadUrl: "#"
    });

    const betterLogin = await storage.createPlugin({
      name: "BetterLogin",
      slug: "better-login",
      shortDescription: "Secure and modern authentication for your server.",
      description: `# BetterLogin\n\nThe ultimate authentication solution for your Minecraft server.\n\n## Features\n- PIN protection\n- 2FA support\n- GUI based login`,
      category: "Security",
      imageUrl: "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?q=80&w=2940&auto=format&fit=crop",
      isPublished: true,
    }, systemUser.id);

    await storage.createVersion({
      pluginId: betterLogin.id,
      version: "2.1.0",
      minecraftVersion: "1.20.1",
      changelog: "- Added 2FA support\n- Fixed bugs",
      downloadUrl: "#"
    });

    // Seed Feedback
    await storage.createFeedback({
      pluginId: betterSeason.id,
      type: "REVIEW",
      rating: 5,
      message: "This plugin is amazing! The winter effects are beautiful.",
    }, systemUser.id);
    
    console.log("Database seeded successfully!");
  }
}
