"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { db, schema } from "@/db";
import { audit } from "@/lib/audit";
import { rateLimit } from "@/lib/rate-limit";
import { requireUser } from "@/lib/session";

// 1. Describe valid input once. Messages are shown to the user, so write them in plain language.
const entryInput = z.object({
  day: z.iso.date({ error: "Pick a day" }),
  minutes: z.coerce
    .number({ error: "Enter the time worked" })
    .int()
    .min(1, "Enter the time worked")
    .max(24 * 60, "A day has at most 24 hours"),
  note: z.string().trim().max(500, "Keep the note under 500 characters").optional(),
});

export type FormState = { ok?: boolean; message?: string; errors?: Record<string, string[] | undefined> };

export async function addEntry(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser(); // 2. who is this?
  if (!rateLimit(`time-entry:${user.id}`, 30)) {
    return { message: "Too many changes in a short time. Please wait a minute." };
  }
  const parsed = entryInput.safeParse(Object.fromEntries(formData)); // 3. validate
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors };

  // 4. write. The owner always comes from the session, never from the form.
  const [row] = await db
    .insert(schema.timeEntry)
    .values({ ...parsed.data, ownerId: user.id })
    .returning({ id: schema.timeEntry.id });

  // 5. audit (field names only), 6. refresh the page
  await audit({ actorId: user.id, action: "create", entity: "time_entry", entityId: row?.id, details: { fields: Object.keys(parsed.data) } });
  revalidatePath("/hours");
  return { ok: true, message: "Saved" };
}

export async function deleteEntry(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = z.uuid().parse(formData.get("id"));
  // Permission check is part of the query: people can only delete their own rows.
  const deleted = await db
    .delete(schema.timeEntry)
    .where(and(eq(schema.timeEntry.id, id), eq(schema.timeEntry.ownerId, user.id)))
    .returning({ id: schema.timeEntry.id });
  if (deleted.length > 0) {
    await audit({ actorId: user.id, action: "delete", entity: "time_entry", entityId: id });
  }
  revalidatePath("/hours");
}
