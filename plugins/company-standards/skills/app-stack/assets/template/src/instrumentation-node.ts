// Server start-up checks (imported only by src/instrumentation.ts on the Node.js runtime).
// Any problem stops the process, so the platform reports a failed start instead of a half-working app.
import { migrateDb } from "./db/migrate";
import { assertProductionEnv } from "./lib/env";

try {
  assertProductionEnv();
  await migrateDb();
} catch (err) {
  console.error("App cannot start:", err instanceof Error ? err.message : err);
  process.exit(1);
}
