"use server";

import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { db, schema } from "@/db";
import { auth } from "@/lib/auth";
import { DEV_PERSONAS, type DevPersona } from "@/lib/dev-personas";
import { devLoginEnabled } from "@/lib/env";

const DEV_ONLY_PASSWORD = "dev-login-only"; // works only when AUTH_DEV_LOGIN=true outside production

// Public by design: this is how test personas sign in. Guarded by devLoginEnabled instead of requireUser().
export async function devSignIn(formData: FormData): Promise<void> {
  if (!devLoginEnabled) throw new Error("Test sign-in is disabled");
  const persona = DEV_PERSONAS[String(formData.get("persona")) as DevPersona];
  if (!persona) throw new Error("Unknown persona");

  const existing = await db.query.user.findFirst({ where: eq(schema.user.email, persona.email) });
  if (!existing) {
    await auth.api.signUpEmail({
      body: { name: persona.name, email: persona.email, password: DEV_ONLY_PASSWORD },
    });
  }
  await db.update(schema.user).set({ roles: persona.roles }).where(eq(schema.user.email, persona.email));
  await auth.api.signInEmail({
    body: { email: persona.email, password: DEV_ONLY_PASSWORD },
    headers: await headers(),
  });
  redirect("/");
}
