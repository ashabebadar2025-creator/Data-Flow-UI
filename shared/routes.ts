import { z } from 'zod';
import { 
  insertPluginSchema, 
  insertVersionSchema, 
  insertFeedbackSchema,
  plugins,
  versions,
  feedback,
  users
} from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
  forbidden: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  plugins: {
    list: {
      method: 'GET' as const,
      path: '/api/plugins',
      input: z.object({
        category: z.string().optional(),
        search: z.string().optional()
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof plugins.$inferSelect>()), // Simplified for list, details separate
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/plugins/:slug',
      responses: {
        200: z.custom<typeof plugins.$inferSelect & { versions: typeof versions.$inferSelect[] }>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/plugins',
      input: insertPluginSchema,
      responses: {
        201: z.custom<typeof plugins.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
        403: errorSchemas.forbidden,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/plugins/:id',
      input: insertPluginSchema.partial(),
      responses: {
        200: z.custom<typeof plugins.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
        403: errorSchemas.forbidden,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/plugins/:id',
      responses: {
        204: z.void(),
        401: errorSchemas.unauthorized,
        403: errorSchemas.forbidden,
        404: errorSchemas.notFound,
      },
    }
  },
  versions: {
    create: {
      method: 'POST' as const,
      path: '/api/plugins/:pluginId/versions',
      input: insertVersionSchema.omit({ pluginId: true }),
      responses: {
        201: z.custom<typeof versions.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
        403: errorSchemas.forbidden,
        404: errorSchemas.notFound,
      },
    }
  },
  feedback: {
    list: {
      method: 'GET' as const,
      path: '/api/feedback',
      input: z.object({
        pluginId: z.coerce.number().optional(),
        type: z.enum(["REVIEW", "BUG", "SUGGESTION"]).optional()
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof feedback.$inferSelect & { user: typeof users.$inferSelect }>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/feedback',
      input: insertFeedbackSchema,
      responses: {
        201: z.custom<typeof feedback.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/feedback/:id',
      responses: {
        204: z.void(),
        401: errorSchemas.unauthorized,
        403: errorSchemas.forbidden,
        404: errorSchemas.notFound,
      },
    }
  }
};

// ============================================
// HELPER: buildUrl
// ============================================
export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

// ============================================
// TYPE HELPERS
// ============================================
export type PluginInput = z.infer<typeof api.plugins.create.input>;
export type VersionInput = z.infer<typeof api.versions.create.input>;
export type FeedbackInput = z.infer<typeof api.feedback.create.input>;
