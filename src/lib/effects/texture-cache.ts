import * as THREE from "three";
import { imageEffectsConfig } from "./effect-config";

export interface LoadedShaderTexture {
  readonly src: string;
  readonly texture: THREE.Texture;
  readonly width: number;
  readonly height: number;
}

interface CacheRecord {
  readonly src: string;
  readonly texture: THREE.Texture;
  readonly width: number;
  readonly height: number;
  refCount: number;
  lastUsedAt: number;
}

/**
 * Resolves a preview-sized Next.js optimized URL for local static assets so small
 * floating hover previews never download multi-megabyte full-resolution originals
 * (Phase 8.2 Section 22). Falls back cleanly to raw `src` for non-local or data URLs.
 */
export function resolveOptimizedShaderImageUrl(src: string, targetWidthPx = 640): string {
  if (!src) return src;
  if (src.startsWith("data:") || src.startsWith("blob:") || /^https?:\/\//i.test(src)) {
    return src;
  }
  if (!src.startsWith("/")) return src;
  // Standard Next.js image device/image size bucket nearest to targetWidthPx
  const allowedWidths = [384, 640, 750, 828, 1080];
  const bucket = allowedWidths.find((w) => w >= targetWidthPx) ?? 828;
  return `/_next/image?url=${encodeURIComponent(src)}&w=${bucket}&q=85`;
}

/**
 * Monotonic request guard preventing asynchronous texture-loading race conditions
 * during rapid zig-zag hovering across multiple projects (Sections 09–10).
 */
export function createAsyncRequestGuard() {
  let token = 0;
  return {
    next(): number {
      token += 1;
      return token;
    },
    isCurrent(candidate: number): boolean {
      return candidate === token;
    },
    invalidate(): void {
      token += 1;
    },
  };
}

/**
 * Pure bounded LRU cache store supporting reference-count pinning so actively bound
 * WebGL textures are NEVER evicted or disposed while in use (Section 22 & 32).
 *
 * Parameterized on `T` so unit tests can verify LRU eviction, reference pinning,
 * deduplication, and full disposal deterministically in Node without a WebGL context.
 */
export class BoundedTextureLru<T extends { dispose: () => void }> {
  private readonly entries = new Map<
    string,
    { key: string; value: T; refCount: number; lastUsedAt: number }
  >();
  private clock = 0;
  private readonly maxEntries: number;

  constructor(maxEntries = imageEffectsConfig.textureCacheLimit) {
    this.maxEntries = Math.max(2, Math.floor(maxEntries));
  }

  get size(): number {
    return this.entries.size;
  }

  has(key: string): boolean {
    return this.entries.has(key);
  }

  get(key: string): T | null {
    const entry = this.entries.get(key);
    if (!entry) return null;
    this.clock += 1;
    entry.lastUsedAt = this.clock;
    return entry.value;
  }

  set(key: string, value: T, pin = false): void {
    const existing = this.entries.get(key);
    this.clock += 1;
    if (existing) {
      if (existing.value !== value) {
        try {
          existing.value.dispose();
        } catch {
          // Best-effort disposal
        }
      }
      this.entries.set(key, {
        key,
        value,
        refCount: pin ? existing.refCount + 1 : existing.refCount,
        lastUsedAt: this.clock,
      });
      return;
    }

    this.entries.set(key, {
      key,
      value,
      refCount: pin ? 1 : 0,
      lastUsedAt: this.clock,
    });
    this.evictIfNeeded();
  }

  pin(key: string): boolean {
    const entry = this.entries.get(key);
    if (!entry) return false;
    this.clock += 1;
    entry.refCount += 1;
    entry.lastUsedAt = this.clock;
    return true;
  }

  release(key: string): void {
    const entry = this.entries.get(key);
    if (!entry) return;
    entry.refCount = Math.max(0, entry.refCount - 1);
    this.evictIfNeeded();
  }

  getRefCount(key: string): number {
    return this.entries.get(key)?.refCount ?? 0;
  }

  evictIfNeeded(): number {
    let evicted = 0;
    while (this.entries.size > this.maxEntries) {
      let oldestUnpinnedKey: string | null = null;
      let oldestTimestamp = Number.POSITIVE_INFINITY;

      for (const [key, entry] of this.entries) {
        if (entry.refCount === 0 && entry.lastUsedAt < oldestTimestamp) {
          oldestTimestamp = entry.lastUsedAt;
          oldestUnpinnedKey = key;
        }
      }

      if (!oldestUnpinnedKey) {
        // Every cached entry is currently pinned by an active shader; wait until released.
        break;
      }

      const victim = this.entries.get(oldestUnpinnedKey);
      this.entries.delete(oldestUnpinnedKey);
      if (victim) {
        try {
          victim.value.dispose();
        } catch {
          // Best-effort disposal
        }
        evicted += 1;
      }
    }
    return evicted;
  }

  disposeAll(): void {
    for (const entry of this.entries.values()) {
      try {
        entry.value.dispose();
      } catch {
        // Best-effort disposal
      }
    }
    this.entries.clear();
  }
}

function loadHtmlImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        resolve(img);
      } else {
        reject(new Error(`Image loaded with zero dimensions: ${url}`));
      }
    };
    img.onerror = () => reject(new Error(`Failed to load shader texture: ${url}`));
    img.src = url;
  });
}

/**
 * WebGL texture manager for Phase 8.2 shader canvases (Section 22).
 *
 * - Deduplicates concurrent image requests.
 * - Uses preview-sized Next.js optimized images with automatic fallback to original `src`.
 * - Configures `THREE.SRGBColorSpace`, `ClampToEdgeWrapping`, `LinearFilter`, and disables
 *   mipmaps for crisp UI screenshots and lower GPU memory.
 * - Enforces bounded LRU eviction without ever disposing actively bound textures.
 */
export class ShaderTextureCache {
  private readonly store: BoundedTextureLru<{
    record: CacheRecord;
    dispose: () => void;
  }>;
  private readonly inFlight = new Map<string, Promise<LoadedShaderTexture | null>>();
  private disposed = false;

  constructor(maxEntries = imageEffectsConfig.textureCacheLimit) {
    this.store = new BoundedTextureLru(maxEntries);
  }

  get size(): number {
    return this.store.size;
  }

  getCached(src: string): LoadedShaderTexture | null {
    const entry = this.store.get(src);
    if (!entry) return null;
    const { record } = entry;
    return {
      src: record.src,
      texture: record.texture,
      width: record.width,
      height: record.height,
    };
  }

  pin(src: string): void {
    this.store.pin(src);
  }

  release(src: string): void {
    this.store.release(src);
  }

  async load(src: string, targetWidthPx = 640): Promise<LoadedShaderTexture | null> {
    if (this.disposed || !src || typeof document === "undefined") return null;

    const cached = this.getCached(src);
    if (cached) return cached;

    const existingPromise = this.inFlight.get(src);
    if (existingPromise) return existingPromise;

    const loadPromise = (async (): Promise<LoadedShaderTexture | null> => {
      try {
        const optimizedUrl = resolveOptimizedShaderImageUrl(src, targetWidthPx);
        let img: HTMLImageElement;
        try {
          img = await loadHtmlImage(optimizedUrl);
        } catch {
          if (optimizedUrl === src) {
            return null;
          }
          img = await loadHtmlImage(src);
        }

        if (this.disposed) return null;

        const texture = new THREE.Texture(img);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.wrapS = THREE.ClampToEdgeWrapping;
        texture.wrapT = THREE.ClampToEdgeWrapping;
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.generateMipmaps = false;
        texture.needsUpdate = true;

        const record: CacheRecord = {
          src,
          texture,
          width: img.naturalWidth,
          height: img.naturalHeight,
          refCount: 0,
          lastUsedAt: Date.now(),
        };

        this.store.set(src, {
          record,
          dispose: () => texture.dispose(),
        });

        return {
          src: record.src,
          texture: record.texture,
          width: record.width,
          height: record.height,
        };
      } catch {
        return null;
      } finally {
        this.inFlight.delete(src);
      }
    })();

    this.inFlight.set(src, loadPromise);
    return loadPromise;
  }

  disposeAll(): void {
    this.disposed = true;
    this.inFlight.clear();
    this.store.disposeAll();
  }
}
