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
