// Simple per-user limiter for server actions that change data (one app instance).
// Example: if (!rateLimit(`save:${user.id}`, 30)) return { error: "Too many changes, please wait a minute." };
const hits = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, maxPerMinute: number, now: number = Date.now()): boolean {
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  entry.count += 1;
  return entry.count <= maxPerMinute;
}
