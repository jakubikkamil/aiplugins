// App roles. The values must match the "App roles" defined on the app's Entra app registration.
// Change this list (and only this list) when the app needs different roles.
export const ROLES = ["user", "manager", "admin"] as const;
export type Role = (typeof ROLES)[number];

/** Every signed-in person has at least "user" (Entra only lets assigned people sign in). */
export const BASE_ROLE: Role = "user";

function isRole(value: string): value is Role {
  return (ROLES as readonly string[]).includes(value);
}

/** Normalises roles from the Entra token (string[]) or the database (comma-separated). */
export function parseRoles(raw: string | readonly string[] | null | undefined): Role[] {
  const list = typeof raw === "string" ? raw.split(",") : (raw ?? []);
  const roles = new Set<Role>([BASE_ROLE]);
  for (const r of list) {
    const v = r.trim().toLowerCase();
    if (isRole(v)) roles.add(v);
  }
  return [...roles];
}

export function serializeRoles(roles: readonly string[]): string {
  return parseRoles(roles).join(",");
}

export function hasRole(roles: readonly Role[], role: Role): boolean {
  return roles.includes(role) || (role !== "admin" && roles.includes("admin"));
}
