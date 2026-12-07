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
