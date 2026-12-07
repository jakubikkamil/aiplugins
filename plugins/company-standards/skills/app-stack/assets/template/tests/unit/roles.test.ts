import { describe, expect, it } from "vitest";

import { hasRole, parseRoles, serializeRoles } from "@/lib/roles";

describe("roles", () => {
  it("always grants the base role", () => {
    expect(parseRoles(undefined)).toEqual(["user"]);
  });

  it("keeps only known roles from the Entra token", () => {
    expect(parseRoles(["Manager", "hacker"])).toEqual(["user", "manager"]);
  });

  it("round-trips through the database format", () => {
    expect(parseRoles(serializeRoles(["admin"]))).toEqual(["user", "admin"]);
  });

  it("admin implies manager, but not the other way round", () => {
    expect(hasRole(["user", "admin"], "manager")).toBe(true);
    expect(hasRole(["user", "manager"], "admin")).toBe(false);
  });
});
