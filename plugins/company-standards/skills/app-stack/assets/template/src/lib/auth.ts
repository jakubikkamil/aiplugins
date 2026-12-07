import "server-only";

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";

import { db, schema } from "@/db";
import { devLoginEnabled, entraEnabled } from "./env";
import { serializeRoles } from "./roles";

// Production servers refuse to start without BETTER_AUTH_SECRET (src/lib/env.ts). The fallback below
// is only for local development and for `next build`, which never serves real users.
const isRealProduction =
  process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build";
const secret = process.env.BETTER_AUTH_SECRET ?? (isRealProduction ? undefined : "insecure-local-only-" + "0".repeat(16));

export const auth = betterAuth({
  appName: "Company App",
  secret,
  database: drizzleAdapter(db, { provider: "pg", schema }),
  // Test personas only (see src/app/sign-in/actions.ts). Off in production.
  emailAndPassword: { enabled: devLoginEnabled, disableSignUp: !devLoginEnabled },
  socialProviders: entraEnabled
    ? {
        microsoft: {
          clientId: process.env.ENTRA_CLIENT_ID!,
          clientSecret: process.env.ENTRA_CLIENT_SECRET!,
          // Single tenant: only people from the company directory can sign in.
          tenantId: process.env.ENTRA_TENANT_ID!,
          prompt: "select_account",
          disableProfilePhoto: true,
          // Refresh name, email and roles from Entra at every sign-in.
          overrideUserInfoOnSignIn: true,
          mapProfileToUser: (profile) => ({
            roles: serializeRoles((profile as { roles?: string[] }).roles ?? []),
          }),
        },
      }
    : undefined,
  user: {
    additionalFields: {
      // input: false → users can never set their own roles.
      roles: { type: "string", required: false, defaultValue: "user", input: false },
    },
  },
  session: {
    expiresIn: 60 * 60 * 8, // one working day
    updateAge: 60 * 60, // slide the session at most once an hour
  },
  rateLimit: { enabled: true, window: 60, max: 30 },
  advanced: { useSecureCookies: process.env.NODE_ENV === "production" },
  plugins: [nextCookies()], // must stay last
});
