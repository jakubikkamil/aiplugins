// Test personas for development and previews (AUTH_DEV_LOGIN=true). Adjust when the app's roles change.
export const DEV_PERSONAS = {
  employee: { name: "Erin Employee", email: "employee@dev.local", roles: "user" },
  manager: { name: "Max Manager", email: "manager@dev.local", roles: "user,manager" },
  admin: { name: "Ada Admin", email: "admin@dev.local", roles: "user,manager,admin" },
} as const;

export type DevPersona = keyof typeof DEV_PERSONAS;
