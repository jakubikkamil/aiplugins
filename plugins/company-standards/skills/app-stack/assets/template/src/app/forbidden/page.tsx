import Link from "next/link";

import { requireUser } from "@/lib/session";

export default async function ForbiddenPage() {
  await requireUser();
  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-semibold">No access</h1>
      <p>You do not have permission to see this page. Ask the app owner if you think you should.</p>
      <Link className="text-brand underline" href="/">
        Back to start
      </Link>
    </section>
  );
}
