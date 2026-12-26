import * as THREE from "three";

/**
 * Validates that any future local 3D model or texture asset path resides strictly inside
 * `/models/` or `/textures/` without path traversal or remote URL dependencies (Section 21).
 */
export function isSafeLocalThreeAssetPath(assetPath: string | null | undefined): boolean {
  if (typeof assetPath !== "string") return false;
  if (assetPath.includes("..") || assetPath.includes("\\")) return false;
  if (/^https?:\/\//i.test(assetPath) || assetPath.startsWith("//")) return false;
  return /^\/(?:models|textures)\/[a-z0-9][a-z0-9/_-]*\.(?:glb|webp|png|jpg|ktx2)$/i.test(
    assetPath
  );
}

/**
 * Generates an original, lightweight procedural brushed-metal roughness map on an
 * offscreen 256×256 canvas — zero external network requests, zero third-party licensing
 * obligations, deterministic studio surface grain, and explicit `.dispose()` support.
 */
export function createBrushedMetalRoughnessTexture(size = 256): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Base mid-low roughness floor (satin brushed finish)
  ctx.fillStyle = "rgb(48, 48, 48)";
  ctx.fillRect(0, 0, size, size);

  // Deterministic pseudo-random fine horizontal machined micro-streaks
  let seed = 1337;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < size; y += 1) {
    const shade = Math.round(34 + nextRand() * 44);
    const alpha = 0.25 + nextRand() * 0.45;
    ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, ${alpha.toFixed(2)})`;
    ctx.fillRect(0, y, size, 1);

    // Occasional finer bright glint line
    if (nextRand() > 0.84) {
      const glint = Math.round(78 + nextRand() * 46);
      const startX = Math.floor(nextRand() * size * 0.6);
      const width = Math.floor(size * (0.25 + nextRand() * 0.55));
      ctx.fillStyle = `rgba(${glint}, ${glint}, ${glint}, 0.28)`;
      ctx.fillRect(startX, y, width, 1);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.colorSpace = THREE.NoColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Safely disposes Three.js geometries and materials on unmount to prevent GPU leaks
 * across Next.js App Router transitions (Section 15).
 */
export function disposeThreeResources(
  resources: ReadonlyArray<{ dispose: () => void } | null | undefined>
): void {
  for (const res of resources) {
    try {
      res?.dispose();
    } catch {
      // Best-effort cleanup
    }
  }
}
