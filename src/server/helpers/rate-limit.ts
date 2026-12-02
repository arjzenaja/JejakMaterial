/**
 * Rate limiter - fixed window, in-memory
 * shortcut: per-process only; upgrade to Redis/Upstash when instances > 1
 */

interface Window {
  count: number;
  resetAt: number;
}

const store = new Map<string, Window>();

function getWindow(key: string, windowMs: number): Window {
  const now = Date.now();
  const existing = store.get(key);
  if (existing && existing.resetAt > now) {
    return existing;
  }
  const newWindow = { count: 0, resetAt: now + windowMs };
  store.set(key, newWindow);
  return newWindow;
}

export function checkRateLimit(key: string, limit: number, windowMs: number): boolean {
  const win = getWindow(key, windowMs);
  if (win.count >= limit) {
    return false; // exceeded
  }
  win.count++;
  return true;
}

export function rateLimitOrThrow(key: string, limit: number, windowMs: number, message = 'Too many requests') {
  if (!checkRateLimit(key, limit, windowMs)) {
    throw Response.json(
      {
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message,
          requestId: crypto.randomUUID(),
        },
      },
      { status: 429 },
    );
  }
}

// Cleanup old windows every 10 minutes (dev/long-running only)
// shortcut: setInterval holds serverless open, skip cleanup in production or add lazy cleanup
if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  setInterval(() => {
    const now = Date.now();
    for (const [key, win] of store.entries()) {
      if (win.resetAt < now) {
        store.delete(key);
      }
    }
  }, 10 * 60 * 1000);
}
