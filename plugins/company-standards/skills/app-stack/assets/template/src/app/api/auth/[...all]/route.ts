import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@/lib/auth";

// Sign-in endpoints (public by design).
export const { GET, POST } = toNextJsHandler(auth);
