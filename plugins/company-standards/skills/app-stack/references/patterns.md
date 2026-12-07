# Patterns: how to build features in a company app

These are complete, tested examples. They come from a "team working hours" feature that was built
on the template and passed `npm run check` plus browser tests. Copy the shape and rename things;
do not invent new patterns.

Rules every pattern follows:
1. `requireUser()`/`requireRole()` first.
2. The owner comes from the session, never from the form.
3. Zod validates input on the server.
4. The permission check is part of the database query.
5. `audit()` records every change to personal data.
6. Messages are in plain language.

## 1. A table (`src/db/schema.ts`, below the "App tables" line)
Add the imports you need (`date`, `integer`, …) to the `drizzle-orm/pg-core` import, then run
`npm run db:generate` and commit the new file in `drizzle/`.
```ts

export const timeEntry = pgTable(
  "time_entry",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    // Owner column: whose data this is. Access rules are built on it.
    ownerId: text("owner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    day: date("day").notNull(),
    minutes: integer("minutes").notNull(), // store whole minutes, never floating-point hours
    note: text("note"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("time_entry_owner_day_idx").on(t.ownerId, t.day)],
);
```

Data type choices: money and durations as integers (cents, minutes), dates as `date`, moments as
`timestamp`, choices as `text` validated by Zod enums. Never use floats for money or time.

## 2. Server actions that change data (`src/app/hours/actions.ts`)
```ts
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
```

## 3. A form with field errors (`src/app/hours/add-entry-form.tsx`)
Browser checks (`required`, `max`) are a convenience. The server action above is what actually
protects the data.
```tsx
"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { addEntry, type FormState } from "./actions";

const inputClass = "mt-1 block w-full rounded-md border border-gray-300 px-3 py-2";

function FieldError({ id, messages }: { id: string; messages?: string[] }) {
  if (!messages?.length) return null;
  return (
    <p id={id} className="mt-1 text-sm text-danger">
      {messages[0]}
    </p>
  );
}

export function AddEntryForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(addEntry, {});
  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-4 sm:items-end">
      <div>
        {/* Every input has a visible label tied to it (accessibility). */}
        <label htmlFor="day" className="text-sm font-medium">
          Day
        </label>
        <input id="day" name="day" type="date" required className={inputClass} aria-describedby="day-error" />
        <FieldError id="day-error" messages={state.errors?.day} />
      </div>
      <div>
        <label htmlFor="minutes" className="text-sm font-medium">
          Minutes worked
        </label>
        <input id="minutes" name="minutes" type="number" min={1} max={1440} required className={inputClass} aria-describedby="minutes-error" />
        <FieldError id="minutes-error" messages={state.errors?.minutes} />
      </div>
      <div>
        <label htmlFor="note" className="text-sm font-medium">
          Note (optional)
        </label>
        <input id="note" name="note" maxLength={500} className={inputClass} aria-describedby="note-error" />
        <FieldError id="note-error" messages={state.errors?.note} />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Add"}
      </Button>
      <p role="status" aria-live="polite" className="text-sm sm:col-span-4">
        {state.message}
      </p>
    </form>
  );
}
```

## 4. A page (`src/app/hours/page.tsx`)
```tsx
import { desc, eq } from "drizzle-orm";

import { Button } from "@/components/ui/button";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/session";
import { deleteEntry } from "./actions";
import { AddEntryForm } from "./add-entry-form";

export default async function MyHoursPage() {
  const user = await requireUser(); // always first
  // Read on the server, filtered to what THIS user may see.
  const entries = await db
    .select()
    .from(schema.timeEntry)
    .where(eq(schema.timeEntry.ownerId, user.id))
    .orderBy(desc(schema.timeEntry.day))
    .limit(200);

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-semibold">My hours</h1>
      <AddEntryForm />
      {entries.length === 0 ? (
        <p className="text-muted">No hours recorded yet.</p>
      ) : (
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Your recorded hours</caption>
          <thead>
            <tr className="border-b">
              <th scope="col" className="py-2">Day</th>
              <th scope="col">Time</th>
              <th scope="col">Note</th>
              <th scope="col"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {entries.map((e) => (
              <tr key={e.id} className="border-b">
                <td className="py-2">{e.day}</td>
                <td>{Math.floor(e.minutes / 60)} h {e.minutes % 60} min</td>
                <td>{e.note}</td>
                <td className="text-right">
                  <form action={deleteEntry}>
                    <input type="hidden" name="id" value={e.id} />
                    <Button type="submit" variant="ghost" aria-label={`Delete entry for ${e.day}`}>
                      Delete
                    </Button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
```

## 5. A manager-only export (`src/app/team/export/route.ts`)
`toCsv` neutralises spreadsheet formulas (CSV injection). Every export of personal data is audited.
```ts
import { asc, eq } from "drizzle-orm";

import { db, schema } from "@/db";
import { audit } from "@/lib/audit";
import { csvResponse, toCsv } from "@/lib/csv";
import { requireRole } from "@/lib/session";

// Managers download everyone's hours as a spreadsheet. Exports of personal data are always audited.
export async function GET() {
  const manager = await requireRole("manager");
  const rows = await db
    .select({ person: schema.user.name, day: schema.timeEntry.day, minutes: schema.timeEntry.minutes })
    .from(schema.timeEntry)
    .innerJoin(schema.user, eq(schema.timeEntry.ownerId, schema.user.id))
    .orderBy(asc(schema.timeEntry.day));
  await audit({ actorId: manager.id, action: "export", entity: "time_entry", details: { rows: rows.length } });
  return csvResponse(toCsv(rows, ["person", "day", "minutes"]), "team-hours.csv");
}
```

## 6. A browser test for the feature (`tests/e2e/hours.spec.ts`)
This proves the rules hold: employees save their own hours, the server rejects bad input,
employees cannot export, and managers can.
```ts
import { expect, test } from "@playwright/test";

async function signInAs(page: import("@playwright/test").Page, persona: RegExp) {
  await page.goto("/sign-in");
  await page.getByRole("button", { name: persona }).click();
  await expect(page.getByRole("heading", { name: /Welcome/ })).toBeVisible();
}

test("employee records hours; only managers can export", async ({ page, browser }) => {
  await signInAs(page, /Erin Employee/);
  await page.goto("/hours");
  await page.getByLabel("Day").fill("2026-12-01");
  await page.getByLabel("Minutes worked").fill("450");
  await page.getByLabel("Note (optional)").fill("=cmd|' /C calc'!A0");
  await page.getByRole("button", { name: "Add" }).click();
  await expect(page.getByRole("status")).toHaveText("Saved");
  await expect(page.getByRole("cell", { name: "7 h 30 min" })).toBeVisible();

  // the SERVER rejects invalid input (browser checks switched off, as an attacker would)
  // and the user sees a plain-language error next to the field
  await page.locator("form").first().evaluate((f) => f.setAttribute("novalidate", ""));
  await page.getByLabel("Day").fill("2026-12-02");
  await page.getByLabel("Minutes worked").fill("2000");
  await page.getByRole("button", { name: "Add" }).click();
  await expect(page.getByText("A day has at most 24 hours")).toBeVisible();

  // employees may not export
  await page.goto("/team/export");
  await expect(page).toHaveURL(/\/forbidden/);

  const managerPage = await (await browser.newContext()).newPage();
  await signInAs(managerPage, /Max Manager/);
  const res = await managerPage.request.get("/team/export");
  expect(res.status()).toBe(200);
  const csv = await res.text();
  expect(csv).toContain('"Erin Employee","2026-12-01","450"');
});
```

## Variations
- **Managers see only their team**: add a `team` table and a `teamId` on `user` (or a membership
  table), then filter with `where(eq(schema.user.teamId, manager.teamId))`. If SPEC.md has no teams,
  managers see everyone, and SPEC.md must say so.
- **Edit a row**: same as delete. `update(...).where(and(eq(id), eq(ownerId, user.id)))`, then
  `audit({action: "update", details: {fields: [...]}})`.
- **Approval flow**: add a `status` column (`text`, Zod enum `["draft","submitted","approved"]`). Only the
  `manager` role may set `approved`, and the action checks the role before the update.
- **Admin page**: `await requireRole("admin")` at the top. Add the link in the layout only when
  `hasRole(user.roles, "admin")`. Hiding the link is for convenience; the `requireRole` call is the security.
