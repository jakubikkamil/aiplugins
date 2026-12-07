import "server-only";

import { db, schema } from "@/db";

type AuditEntry = {
  actorId: string;
  action: "create" | "update" | "delete" | "export" | "view-others";
  entity: string;
  entityId?: string;
  /** Field names or counts only, e.g. { fields: ["hours", "date"] }. Never personal values. */
  details?: Record<string, unknown>;
};

/** Records who did what. Call it for every change to personal or confidential data. */
export async function audit(entry: AuditEntry): Promise<void> {
  await db.insert(schema.auditLog).values(entry);
}
