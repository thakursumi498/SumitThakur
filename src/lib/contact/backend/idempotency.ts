import type { ContactBackendEnv } from "./config";

/**
 * Bounded-TTL Idempotency Store preventing duplicate inquiry emails from retries
 * or concurrent double-submissions (Phase 7.3 Section 17).
 *
 * - Acquires an atomic `"in_progress"` lock before invoking Resend.
 * - Replays the confirmed acceptance result when an identical payload retries.
 * - Rejects reuse of an existing `submissionId` with a different payload fingerprint.
 * - Releases the lock if email delivery fails so the visitor can safely retry.
 */

export const DEFAULT_IDEMPOTENCY_TTL_SECONDS = 900; // 15 minutes
export const IN_PROGRESS_LOCK_TTL_SECONDS = 45;

export interface IdempotencyRecord {
  readonly state: "in_progress" | "completed";
  readonly payloadHash: string;
  readonly inquiryId: string;
  readonly acceptedMessage: string;
  readonly createdAt: number;
}

export type IdempotencyAcquireResult =
  | { readonly status: "acquired" }
  | { readonly status: "in_progress" }
  | { readonly status: "conflict" }
  | { readonly status: "replayed"; readonly inquiryId: string; readonly message: string };

export interface IdempotencyStore {
  readonly backendName: "upstash-redis" | "memory";
  tryAcquire(
    key: string,
    record: IdempotencyRecord,
    ttlSeconds: number
  ): Promise<{ acquired: boolean; existing?: IdempotencyRecord }>;
  complete(key: string, record: IdempotencyRecord, ttlSeconds: number): Promise<void>;
  release(key: string): Promise<void>;
}

interface MemoryIdempotencyEntry {
  record: IdempotencyRecord;
  expiresAt: number;
}

export class MemoryIdempotencyStore implements IdempotencyStore {
  readonly backendName = "memory" as const;
  private readonly entries = new Map<string, MemoryIdempotencyEntry>();
  private readonly maxEntries: number;
  private readonly nowFn: () => number;

  constructor(options: { maxEntries?: number; nowFn?: () => number } = {}) {
    this.maxEntries = options.maxEntries ?? 2000;
    this.nowFn = options.nowFn ?? (() => Date.now());
  }

  async tryAcquire(
    key: string,
    record: IdempotencyRecord,
    ttlSeconds: number
  ): Promise<{ acquired: boolean; existing?: IdempotencyRecord }> {
    const now = this.nowFn();
    const current = this.entries.get(key);
    if (current && current.expiresAt > now) {
      return { acquired: false, existing: current.record };
    }

    this.pruneIfNeeded(now);
    this.entries.set(key, {
      record,
      expiresAt: now + ttlSeconds * 1000,
    });
    return { acquired: true };
  }

  async complete(key: string, record: IdempotencyRecord, ttlSeconds: number): Promise<void> {
    const now = this.nowFn();
    this.entries.set(key, {
      record,
      expiresAt: now + ttlSeconds * 1000,
    });
  }

  async release(key: string): Promise<void> {
    this.entries.delete(key);
  }

  clear(): void {
    this.entries.clear();
  }

  private pruneIfNeeded(now: number): void {
    if (this.entries.size < this.maxEntries) return;
    for (const [k, v] of this.entries) {
      if (v.expiresAt <= now) this.entries.delete(k);
    }
  }
}

export class UpstashIdempotencyStore implements IdempotencyStore {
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

  private async runCommand(command: string[]): Promise<unknown> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await this.fetchFn(this.baseUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(command),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`Upstash idempotency HTTP ${response.status}`);
      }

      const data = (await response.json()) as { result?: unknown };
      return data.result;
    } finally {
      clearTimeout(timer);
    }
  }

  async tryAcquire(
    key: string,
    record: IdempotencyRecord,
    ttlSeconds: number
  ): Promise<{ acquired: boolean; existing?: IdempotencyRecord }> {
    const setRes = await this.runCommand([
      "SET",
      key,
      JSON.stringify(record),
      "NX",
      "EX",
      String(ttlSeconds),
    ]);

    if (setRes === "OK") {
      return { acquired: true };
    }

    const rawExisting = await this.runCommand(["GET", key]);
    if (typeof rawExisting === "string") {
      try {
        return { acquired: false, existing: JSON.parse(rawExisting) as IdempotencyRecord };
      } catch {
        return { acquired: false };
      }
    }
    return { acquired: false };
  }

  async complete(key: string, record: IdempotencyRecord, ttlSeconds: number): Promise<void> {
    await this.runCommand(["SET", key, JSON.stringify(record), "EX", String(ttlSeconds)]);
  }

  async release(key: string): Promise<void> {
    await this.runCommand(["DEL", key]);
  }
}

const defaultMemoryIdempotencyStore = new MemoryIdempotencyStore();

export function createIdempotencyStore(config: ContactBackendEnv): IdempotencyStore {
  if (config.upstashRedisUrl && config.upstashRedisToken) {
    return new UpstashIdempotencyStore({
      url: config.upstashRedisUrl,
      token: config.upstashRedisToken,
    });
  }
  return defaultMemoryIdempotencyStore;
}

/**
 * Coordinates atomic idempotency acquisition, conflict rejection, concurrent lock handling,
 * and replay of previously accepted submissions.
 */
export async function acquireSubmissionIdempotency(params: {
  readonly store: IdempotencyStore;
  readonly submissionId: string;
  readonly payloadHash: string;
  readonly inquiryId: string;
}): Promise<IdempotencyAcquireResult> {
  const key = `contact:idem:${params.submissionId}`;
  const candidate: IdempotencyRecord = {
    state: "in_progress",
    payloadHash: params.payloadHash,
    inquiryId: params.inquiryId,
    acceptedMessage: "Your inquiry has been received.",
    createdAt: Date.now(),
  };

  try {
    const res = await params.store.tryAcquire(key, candidate, IN_PROGRESS_LOCK_TTL_SECONDS);
    if (res.acquired) {
      return { status: "acquired" };
    }

    const existing = res.existing;
    if (!existing) {
      return { status: "in_progress" };
    }

    if (existing.payloadHash !== params.payloadHash) {
      return { status: "conflict" };
    }

    if (existing.state === "in_progress") {
      return { status: "in_progress" };
    }

    return {
      status: "replayed",
      inquiryId: existing.inquiryId,
      message: existing.acceptedMessage,
    };
  } catch {
    // If distributed idempotency store is temporarily unreachable, allow Resend's native
    // Idempotency-Key header to remain the secondary deduplication guard.
    return { status: "acquired" };
  }
}

export async function completeSubmissionIdempotency(params: {
  readonly store: IdempotencyStore;
  readonly submissionId: string;
  readonly payloadHash: string;
  readonly inquiryId: string;
  readonly acceptedMessage: string;
}): Promise<void> {
  const key = `contact:idem:${params.submissionId}`;
  try {
    await params.store.complete(
      key,
      {
        state: "completed",
        payloadHash: params.payloadHash,
        inquiryId: params.inquiryId,
        acceptedMessage: params.acceptedMessage,
        createdAt: Date.now(),
      },
      DEFAULT_IDEMPOTENCY_TTL_SECONDS
    );
  } catch {
    // Do not fail an already accepted email if post-send cache write fails
  }
}

export async function releaseSubmissionIdempotency(
  store: IdempotencyStore,
  submissionId: string
): Promise<void> {
  const key = `contact:idem:${submissionId}`;
  try {
    await store.release(key);
  } catch {
    // Best-effort lock release; IN_PROGRESS_LOCK_TTL_SECONDS expires automatically
  }
}
