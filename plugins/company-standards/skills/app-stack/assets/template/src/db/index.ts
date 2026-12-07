import "server-only";

import { mkdirSync } from "node:fs";

import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePg, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { Pool } from "pg";

import * as schema from "./schema";

export type Db = NodePgDatabase<typeof schema>;

// One database API, two engines:
// - DATABASE_URL set (production, shared environments): real PostgreSQL.
// - not set (local development, sandboxes): PGlite, an embedded PostgreSQL stored in .data/pglite.
// Both speak the same SQL, so the same schema and migrations work everywhere.
function createDb(): Db {
  const url = process.env.DATABASE_URL;
  if (url) {
    return drizzlePg(new Pool({ connectionString: url, max: 10 }), { schema });
  }
  const dir = process.env.PGLITE_DIR ?? ".data/pglite";
  mkdirSync(dir, { recursive: true });
  // Same query API; the cast keeps one type for the rest of the app.
  return drizzlePglite(new PGlite(dir), { schema }) as unknown as Db;
}

// Connect on first use (not at import, so `next build` never opens a database),
// and reuse one connection across hot reloads in development.
const globalForDb = globalThis as unknown as { __db?: Db };
export function getDb(): Db {
  globalForDb.__db ??= createDb();
  return globalForDb.__db;
}

/** The database. Import it anywhere on the server: `import { db, schema } from "@/db"`. */
export const db: Db = new Proxy({} as Db, {
  get(_target, prop) {
    const real = getDb();
    const value = Reflect.get(real, prop, real);
    return typeof value === "function" ? value.bind(real) : value;
  },
});

export { schema };
