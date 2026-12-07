import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "./auth";
import { hasRole, parseRoles, type Role } from "./roles";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  roles: Role[];
};

/** The signed-in person, or null. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const u = session.user as typeof session.user & { roles?: string | null };
  return { id: u.id, name: u.name, email: u.email, roles: parseRoles(u.roles) };
}

/**
 * Use at the top of EVERY page, server action and route handler.
 * Sends signed-out people to the sign-in page.
 */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  return user;
}

/** Like requireUser, but also needs a role. People without it see the "no access" page. */
export async function requireRole(role: Role): Promise<CurrentUser> {
  const user = await requireUser();
  if (!hasRole(user.roles, role)) redirect("/forbidden");
  return user;
}
