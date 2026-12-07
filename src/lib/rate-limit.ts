// Small request limits, kept in this server's memory. They stop one visitor
// from flooding the game or burning through the sign-in email allowance.
// They reset when the server restarts, and each server keeps its own count,
// which is fine for a single small service.

type Window = { start: number; count: number };
const windows = new Map<string, Window>();
const MAX_KEYS = 20_000;

// True if this request is within `limit` requests per `windowMs` for `key`.
export function allow(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
  const w = windows.get(key);
  if (!w || now - w.start >= windowMs) {
    if (windows.size >= MAX_KEYS) prune(now);
    windows.set(key, { start: now, count: 1 });
    return true;
  }
  w.count++;
  return w.count <= limit;
}

function prune(now: number) {
  for (const [key, w] of windows) if (now - w.start >= 10 * 60_000) windows.delete(key);
  // Still full of live windows: drop the oldest half rather than grow without limit.
  if (windows.size >= MAX_KEYS) {
    let n = 0;
    for (const key of windows.keys()) {
      if (n++ > MAX_KEYS / 2) break;
      windows.delete(key);
    }
  }
}

// The visitor's address as the hosting platform's proxy reports it. The
// proxy sets X-Real-IP and appends the real address to X-Forwarded-For, so
// the LAST forwarded entry is the one to trust: anything before it can be
// typed in by the visitor.
export function clientIp(headers: Headers): string {
  const real = headers.get("x-real-ip")?.trim();
  if (real) return real;
  const forwarded = (headers.get("x-forwarded-for") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  return forwarded.at(-1) ?? "";
}
