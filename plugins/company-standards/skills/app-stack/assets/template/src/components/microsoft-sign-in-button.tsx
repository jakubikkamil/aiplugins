"use client";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function MicrosoftSignInButton() {
  return (
    <Button
      className="w-full"
      onClick={() => authClient.signIn.social({ provider: "microsoft", callbackURL: "/" })}
    >
      Sign in with your company account
    </Button>
  );
}
