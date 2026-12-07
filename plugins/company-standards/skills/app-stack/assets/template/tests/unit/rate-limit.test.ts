import { expect, it } from "vitest";

import { rateLimit } from "@/lib/rate-limit";

it("allows up to the limit per minute, then blocks, then resets", () => {
  const t = 1_000_000;
  expect(rateLimit("k", 2, t)).toBe(true);
  expect(rateLimit("k", 2, t)).toBe(true);
  expect(rateLimit("k", 2, t)).toBe(false);
  expect(rateLimit("k", 2, t + 61_000)).toBe(true);
});
