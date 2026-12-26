export type ToastKind = "success" | "error" | "info" | "warning";

export interface ToastItem {
  readonly id: string;
  readonly kind: ToastKind;
  readonly title: string;
  readonly description?: string;
  readonly actionLabel?: string;
  readonly actionHref?: string;
  readonly createdAt: number;
}

export interface ShowToastOptions {
  readonly id?: string;
  readonly kind?: ToastKind;
  readonly title: string;
  readonly description?: string;
  readonly actionLabel?: string;
  readonly actionHref?: string;
  readonly durationMs?: number;
}

const DEFAULT_DURATION_MS = 4200;
const ACTIONABLE_DURATION_MS = 7000;
const MAX_VISIBLE_TOASTS = 3;

let toastsSnapshot: readonly ToastItem[] = [];
const listeners = new Set<() => void>();
const timers = new Map<string, ReturnType<typeof setTimeout>>();
const remainingDurations = new Map<string, { remainingMs: number; startedAt: number }>();
let sequence = 0;

function emit(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeToasts(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getToastsSnapshot(): readonly ToastItem[] {
  return toastsSnapshot;
}

function scheduleDismiss(id: string, durationMs: number): void {
  const existingTimer = timers.get(id);
  if (existingTimer) {
    clearTimeout(existingTimer);
    timers.delete(id);
  }
  if (durationMs <= 0) {
    remainingDurations.delete(id);
    return;
  }
  remainingDurations.set(id, { remainingMs: durationMs, startedAt: Date.now() });
  const timer = setTimeout(() => {
    dismissToast(id);
  }, durationMs);
  timers.set(id, timer);
}

export function pauseToastTimer(id: string): void {
  const timer = timers.get(id);
  const meta = remainingDurations.get(id);
  if (!timer || !meta) return;
  clearTimeout(timer);
  timers.delete(id);
  const elapsed = Date.now() - meta.startedAt;
  remainingDurations.set(id, {
    remainingMs: Math.max(1200, meta.remainingMs - elapsed),
    startedAt: Date.now(),
  });
}

export function resumeToastTimer(id: string): void {
  if (timers.has(id)) return;
  const meta = remainingDurations.get(id);
  if (!meta) return;
  scheduleDismiss(id, meta.remainingMs);
}

export function dismissToast(id: string): void {
  const timer = timers.get(id);
  if (timer) {
    clearTimeout(timer);
    timers.delete(id);
  }
  remainingDurations.delete(id);
  const next = toastsSnapshot.filter((item) => item.id !== id);
  if (next.length !== toastsSnapshot.length) {
    toastsSnapshot = next;
    emit();
  }
}

export function clearAllToasts(): void {
  for (const timer of timers.values()) {
    clearTimeout(timer);
  }
  timers.clear();
  remainingDurations.clear();
  if (toastsSnapshot.length > 0) {
    toastsSnapshot = [];
    emit();
  }
}

/**
 * Lightweight deduplicating notification emitter (Phase 8.4 Section 13).
 *
 * - Deduplicates identical active `id` or `(kind + title)` toasts so repeated clicks
 *   refresh timing cleanly instead of stacking duplicate banners.
 * - Caps simultaneous visible toasts at 3 and supports explicit dismissal.
 */
export function showToast(options: ShowToastOptions): string {
  const kind: ToastKind = options.kind ?? "info";
  const title = options.title.trim();
  if (!title) return "";

  const existingDuplicate = toastsSnapshot.find(
    (item) =>
      (options.id && item.id === options.id) ||
      (!options.id && item.kind === kind && item.title === title)
  );

  const id = existingDuplicate?.id ?? options.id ?? `toast-${++sequence}`;
  const item: ToastItem = {
    id,
    kind,
    title,
    description: options.description,
    actionLabel: options.actionLabel,
    actionHref: options.actionHref,
    createdAt: Date.now(),
  };

  const existingTimer = timers.get(id);
  if (existingTimer) {
    clearTimeout(existingTimer);
    timers.delete(id);
  }

  const withoutExisting = toastsSnapshot.filter((t) => t.id !== id);
  const trimmed = [...withoutExisting, item].slice(-MAX_VISIBLE_TOASTS);
  toastsSnapshot = trimmed;
  emit();

  const defaultDuration =
    kind === "error"
      ? 0
      : kind === "warning" || (options.actionLabel && options.actionHref)
        ? ACTIONABLE_DURATION_MS
        : DEFAULT_DURATION_MS;
  const duration = options.durationMs ?? defaultDuration;
  scheduleDismiss(id, duration);

  return id;
}
