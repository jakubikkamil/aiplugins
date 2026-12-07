import { z } from "zod";

const isProduction = process.env.NODE_ENV === "production";

/** Sign-in with test personas, no Entra needed. Never available in production. */
export const devLoginEnabled = process.env.AUTH_DEV_LOGIN === "true" && !isProduction;

/** Company sign-in is on as soon as the Entra app registration values are provided. */
export const entraEnabled = Boolean(process.env.ENTRA_CLIENT_ID);

const productionEnv = z.object({
  BETTER_AUTH_SECRET: z.string().min(32, "must be at least 32 random characters"),
  BETTER_AUTH_URL: z.url(),
  DATABASE_URL: z.string().startsWith("postgres"),
  ENTRA_CLIENT_ID: z.string().min(1),
  ENTRA_CLIENT_SECRET: z.string().min(1),
  ENTRA_TENANT_ID: z.string().min(1),
});

/** Refuse to start in production when required settings are missing. Values are never printed. */
export function assertProductionEnv(): void {
  if (!isProduction) return;
  const result = productionEnv.safeParse(process.env);
  if (!result.success) {
    const problems = result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("\n  ");
    throw new Error(`Missing or invalid settings:\n  ${problems}`);
  }
  if (process.env.AUTH_DEV_LOGIN === "true") {
    throw new Error("AUTH_DEV_LOGIN must not be enabled in production");
  }
}
