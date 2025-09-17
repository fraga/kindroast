const WINDOW_MS = 10 * 60 * 1000; // 10 minutes

type Key = string; // e.g., IP
const store = new Map<Key, number[]>();

export function rateLimitCheck(key: Key, limit = 10) {
  const now = Date.now();
  const windowStart = now - WINDOW_MS;
  const arr = store.get(key) ?? [];
  const recent = arr.filter((t) => t > windowStart);
  if (recent.length >= limit) {
    return { allowed: false, remaining: 0, resetMs: recent[0] + WINDOW_MS - now };
  }
  recent.push(now);
  store.set(key, recent);
  return { allowed: true, remaining: limit - recent.length, resetMs: WINDOW_MS };
}

