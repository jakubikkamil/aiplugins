import { redirect } from "next/navigation";

import { Logo } from "@/components/logo";
import { MicrosoftSignInButton } from "@/components/microsoft-sign-in-button";
import { Button } from "@/components/ui/button";
import { devLoginEnabled, entraEnabled } from "@/lib/env";
import { DEV_PERSONAS } from "@/lib/dev-personas";
import { getCurrentUser } from "@/lib/session";
import { devSignIn } from "./actions";

// Public by design (excluded in src/proxy.ts). The only page that does not call requireUser().
export default async function SignInPage() {
  if (await getCurrentUser()) redirect("/");
  return (
    <section className="mx-auto max-w-sm space-y-6 py-12">
      <div className="flex items-center gap-3">
        <Logo variant="dark" size={48} />
        <h1 className="text-2xl font-semibold text-brand">Sign in</h1>
      </div>
      {entraEnabled && <MicrosoftSignInButton />}
      {!entraEnabled && !devLoginEnabled && (
        <p role="alert" className="text-danger">
          Company sign-in is not set up yet. Ask IT for the app registration (see AGENTS.md).
        </p>
      )}
      {devLoginEnabled && (
        <form action={devSignIn} className="space-y-3 rounded border border-dashed p-4">
          <p className="text-sm text-muted">Test sign-in (development only)</p>
          {Object.entries(DEV_PERSONAS).map(([key, p]) => (
            <Button key={key} type="submit" name="persona" value={key} variant="outline" className="w-full">
              {p.name} ({p.roles})
            </Button>
          ))}
        </form>
      )}
    </section>
  );
}
