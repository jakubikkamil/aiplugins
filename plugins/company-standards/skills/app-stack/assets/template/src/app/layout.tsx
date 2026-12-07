import type { Metadata } from "next";
import Link from "next/link";

import { Logo } from "@/components/logo";
import { SignOutButton } from "@/components/sign-out-button";
import { getCurrentUser } from "@/lib/session";
import "./globals.css";

// TODO(app): set the app's real name and one-line purpose.
export const metadata: Metadata = {
  title: "Company App",
  description: "Internal company application",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return (
    <html lang="en">
      <body className="min-h-screen bg-surface font-sans text-gray-900 antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:p-2">
          Skip to content
        </a>
        <header className="bg-navy text-white">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 p-4">
            <Link href="/" className="flex items-center gap-3 rounded">
              <Logo variant="light" />
              <span className="text-lg font-semibold">{metadata.title as string}</span>
            </Link>
            {user && (
              <div className="flex items-center gap-3 text-sm">
                <span>{user.name}</span>
                <SignOutButton />
              </div>
            )}
          </div>
        </header>
        <main id="main" className="mx-auto max-w-5xl p-4">
          {children}
        </main>
      </body>
    </html>
  );
}
