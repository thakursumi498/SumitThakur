import type { ContactBackendEnv } from "./config";

/**
 * Production-compatible distributed Rate Limiter (Phase 7.3 Section 13).
 *
 * - Uses Upstash Redis REST API (`INCR` + `EXPIRE` transaction over `fetch`) in serverless
 *   deployments when `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are configured.
 * - Falls back cleanly to a bounded TTL in-memory store for local development and tests.
 * - Enforces dual windows (default: 3/minute and 10/hour per hashed client identifier) plus
 *   separate recipient acknowledgement limits to prevent email-relay abuse.
 */

export interface RateLimitWindowCheck {
  readonly key: string;
  readonly limit: number;
  readonly windowSeconds: number;
}

export interface RateLimitStore {
  readonly backendName: "upstash-redis" | "memory";
  incrementWindow(
    key: string,
    windowSeconds: number
  ): Promise<{ count: number; ttlSeconds: number }>;
}

export interface RateLimitDecision {
  readonly allowed: boolean;
  readonly retryAfterSeconds: number;
  readonly backend: "upstash-redis" | "memory" | "disabled" | "degraded";
  readonly unavailable?: boolean;
}

interface MemoryBucket {
  count: number;
  expiresAt: number;
}

/**
 * Bounded in-memory fixed-window store for local development and unit tests.
 * Automatically prunes expired buckets to avoid unbounded memory growth.
 */
export class MemoryRateLimitStore implements RateLimitStore {
  readonly backendName = "memory" as const;
  private readonly buckets = new Map<string, MemoryBucket>();
  private readonly maxEntries: number;
  private readonly nowFn: () => number;

  constructor(options: { maxEntries?: number; nowFn?: () => number } = {}) {
    this.maxEntries = options.maxEntries ?? 2000;
    this.nowFn = options.nowFn ?? (() => Date.now());
  }

  async incrementWindow(
    key: string,
    windowSeconds: number
  ): Promise<{ count: number; ttlSeconds: number }> {
    const now = this.nowFn();
    const existing = this.buckets.get(key);

    if (!existing || existing.expiresAt <= now) {
      this.pruneIfNeeded(now);
      const expiresAt = now + windowSeconds * 1000;
      this.buckets.set(key, { count: 1, expiresAt });
      return { count: 1, ttlSeconds: windowSeconds };
    }

    existing.count += 1;
    const ttlSeconds = Math.max(1, Math.ceil((existing.expiresAt - now) / 1000));
    return { count: existing.count, ttlSeconds };
  }

  clear(): void {
    this.buckets.clear();
  }

  private pruneIfNeeded(now: number): void {
    if (this.buckets.size < this.maxEntries) return;
    for (const [k, v] of this.buckets) {
      if (v.expiresAt <= now) this.buckets.delete(k);
    }
    if (this.buckets.size >= this.maxEntries) {
      const oldestKey = this.buckets.keys().next().value;
      if (oldestKey) this.buckets.delete(oldestKey);
    }
  }
}

/**
 * Distributed Upstash Redis REST API rate-limit store for serverless deployments (Vercel).
 * Zero external Redis client dependencies; enforces a strict 2-second abort timeout.
 */
export class UpstashRateLimitStore implements RateLimitStore {
  readonly backendName = "upstash-redis" as const;
  private readonly baseUrl: string;
  private readonly token: string;
  private readonly fetchFn: typeof fetch;
  private readonly timeoutMs: number;

  constructor(options: { url: string; token: string; fetchFn?: typeof fetch; timeoutMs?: number }) {
    this.baseUrl = options.url.replace(/\/+$/, "");
    this.token = options.token;
    this.fetchFn = options.fetchFn ?? fetch;
    this.timeoutMs = options.timeoutMs ?? 2_000;
  }

  async incrementWindow(
    key: string,
    windowSeconds: number
  ): Promise<{ count: number; ttlSeconds: number }> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await this.fetchFn(`${this.baseUrl}/multi-exec`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([
          ["INCR", key],
          ["EXPIRE", key, String(windowSeconds), "NX"],
          ["TTL", key],
        ]),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`Upstash REST returned HTTP ${response.status}`);
      }

      const data = (await response.json()) as Array<{ result?: number; error?: string }>;
      const count = data[0]?.result;
      const expirySet = data[1]?.result;
      const ttlSeconds = data[2]?.result;

      if (
        data.length !== 3 ||
        data.some((command) => command.error) ||
        typeof count !== "number" ||
        !Number.isInteger(count) ||
        count < 1 ||
        (expirySet !== 0 && expirySet !== 1) ||
        typeof ttlSeconds !== "number" ||
        !Number.isInteger(ttlSeconds) ||
        ttlSeconds < 0
      ) {
        throw new Error("Unexpected Upstash rate limit transaction response");
      }

      return { count, ttlSeconds };
    } finally {
      clearTimeout(timer);
    }
  }
}

/** Shared process-level memory fallback store for local development */
const defaultMemoryRateLimitStore = new MemoryRateLimitStore();

export function createRateLimitStore(config: ContactBackendEnv): RateLimitStore {
  if (config.upstashRedisUrl && config.upstashRedisToken) {
    return new UpstashRateLimitStore({
      url: config.upstashRedisUrl,
      token: config.upstashRedisToken,
    });
  }
  return defaultMemoryRateLimitStore;
}

/**
 * Evaluates multiple rate-limit windows (e.g. per-minute and per-hour) safely.
 * Respects `rateLimitFailClosed` when the distributed store encounters an outage.
 */
export async function checkRateLimits(
  windows: readonly RateLimitWindowCheck[],
  options: {
    readonly enabled: boolean;
    readonly failClosed: boolean;
    readonly store: RateLimitStore;
  }
): Promise<RateLimitDecision> {
  if (!options.enabled || windows.length === 0) {
    return { allowed: true, retryAfterSeconds: 0, backend: "disabled" };
  }

  let worstRetryAfter = 0;
  let exceeded = false;

  try {
    for (const win of windows) {
      const { count, ttlSeconds } = await options.store.incrementWindow(win.key, win.windowSeconds);
      if (count > win.limit) {
        exceeded = true;
        worstRetryAfter = Math.max(worstRetryAfter, ttlSeconds);
      }
    }

    return {
      allowed: !exceeded,
      retryAfterSeconds: exceeded ? Math.max(1, worstRetryAfter) : 0,
      backend: options.store.backendName,
    };
  } catch {
    if (options.failClosed) {
      return {
        allowed: false,
        retryAfterSeconds: 60,
        backend: "degraded",
        unavailable: true,
      };
    }
    // Documented fail-open default so temporary Redis blips do not drop genuine inquiries
    return {
      allowed: true,
      retryAfterSeconds: 0,
      backend: "degraded",
      unavailable: true,
    };
  }
}
