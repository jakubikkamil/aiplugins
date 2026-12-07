import "server-only";

import { migrate as migratePg } from "drizzle-orm/node-postgres/migrator";
import type { PgliteDatabase } from "drizzle-orm/pglite";
import { migrate as migratePglite } from "drizzle-orm/pglite/migrator";

import { getDb } from "./index";

/** Applies pending SQL migrations from ./drizzle. Runs once at server start. */
export async function migrateDb(): Promise<void> {
  const migrationsFolder = "drizzle";
  const db = getDb();
  if (process.env.DATABASE_URL) {
    await migratePg(db, { migrationsFolder });
  } else {
    await migratePglite(db as unknown as PgliteDatabase<Record<string, unknown>>, { migrationsFolder });
  }
}
