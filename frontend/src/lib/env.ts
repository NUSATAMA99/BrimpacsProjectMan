import { z } from 'zod';

const serverEnvSchema = z.object({
  GAS_WEBAPP_URL: z.string().url().optional(),
  GAS_API_SECRET: z.string().min(1).optional(),
  SESSION_SECRET: z.string().min(16).optional(),
});

/**
 * Reads server-only environment variables for BFF routes.
 * Never import this file in Client Components.
 */
export function getServerEnv() {
  return serverEnvSchema.parse({
    GAS_WEBAPP_URL: process.env.GAS_WEBAPP_URL,
    GAS_API_SECRET: process.env.GAS_API_SECRET,
    SESSION_SECRET: process.env.SESSION_SECRET,
  });
}
