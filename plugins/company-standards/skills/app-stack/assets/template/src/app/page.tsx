import { requireUser } from "@/lib/session";

// TODO(app): replace this placeholder with the app's start page.
export default async function HomePage() {
  const user = await requireUser();
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-semibold">Welcome, {user.name}</h1>
      <p className="text-muted">
        Your roles: <span data-testid="roles">{user.roles.join(", ")}</span>
      </p>
    </section>
  );
}
