"use client";

import type { PointerSnapshot } from "@/types/interactions";

type PointerListener = (snapshot: PointerSnapshot) => void;

let subscriberCount = 0;
let listenersBound = false;
let lastTimestamp = 0;

const listeners = new Set<PointerListener>();

let snapshot: PointerSnapshot = {
  x: 0,
  y: 0,
  deltaX: 0,
  deltaY: 0,
  velocityX: 0,
  velocityY: 0,
  speed: 0,
  directionX: 0,
  directionY: 0,
  isVisible: false,
  hasMoved: false,
  isTouchInput: false,
};

function notify(): void {
  listeners.forEach((listener) => listener(snapshot));
}

function handlePointerMove(event: PointerEvent): void {
  const isTouch = event.pointerType === "touch";
  const now = performance.now();
  const dt = Math.max(8, now - (lastTimestamp || now - 16));
  lastTimestamp = now;

  const nextX = event.clientX;
  const nextY = event.clientY;
  const deltaX = snapshot.hasMoved ? nextX - snapshot.x : 0;
  const deltaY = snapshot.hasMoved ? nextY - snapshot.y : 0;
  const velocityX = (deltaX / dt) * 16;
  const velocityY = (deltaY / dt) * 16;
  const speed = Math.hypot(velocityX, velocityY);

  snapshot = {
    x: nextX,
    y: nextY,
    deltaX,
    deltaY,
    velocityX,
    velocityY,
    speed,
    directionX: deltaX > 0.5 ? 1 : deltaX < -0.5 ? -1 : 0,
    directionY: deltaY > 0.5 ? 1 : deltaY < -0.5 ? -1 : 0,
    isVisible: !isTouch,
    hasMoved: true,
    isTouchInput: isTouch,
  };

  notify();
}

function handlePointerDown(event: PointerEvent): void {
  const isTouch = event.pointerType === "touch";
  if (isTouch !== snapshot.isTouchInput || (isTouch && snapshot.isVisible)) {
    snapshot = {
      ...snapshot,
      x: event.clientX,
      y: event.clientY,
      isVisible: !isTouch,
      isTouchInput: isTouch,
    };
    notify();
  }
}

function handleDocumentLeave(): void {
  if (!snapshot.isVisible) return;
  snapshot = {
    ...snapshot,
    velocityX: 0,
    velocityY: 0,
    speed: 0,
    isVisible: false,
  };
  notify();
}

function handleWindowBlur(): void {
  handleDocumentLeave();
}

function bindGlobalPointerListeners(): void {
  if (typeof window === "undefined" || listenersBound) {
    return;
  }

  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  window.addEventListener("pointerdown", handlePointerDown, { passive: true });
  document.documentElement.addEventListener("pointerleave", handleDocumentLeave, { passive: true });
  window.addEventListener("blur", handleWindowBlur);
  listenersBound = true;
}

function unbindGlobalPointerListeners(): void {
  if (typeof window === "undefined" || !listenersBound) {
    return;
  }

  window.removeEventListener("pointermove", handlePointerMove);
  window.removeEventListener("pointerdown", handlePointerDown);
  document.documentElement.removeEventListener("pointerleave", handleDocumentLeave);
  window.removeEventListener("blur", handleWindowBlur);
  listenersBound = false;
}

/**
 * Ref-counted global pointer subscription.
 * Keeps strictly ONE passive window listener set regardless of how many
 * components observe pointer coordinates — zero React state updates per frame.
 */
export function subscribePointerSnapshot(listener: PointerListener): () => void {
  listeners.add(listener);
  subscriberCount += 1;
  if (subscriberCount === 1) {
    bindGlobalPointerListeners();
  }

  return () => {
    listeners.delete(listener);
    subscriberCount = Math.max(0, subscriberCount - 1);
    if (subscriberCount === 0) {
      unbindGlobalPointerListeners();
    }
  };
}

export function getPointerSnapshot(): PointerSnapshot {
  return snapshot;
}

/**
 * Clamps a floating cursor-following preview inside safe viewport bounds so
 * previews never clip past screen edges or obscure top navigation chrome.
 */
export function clampPreviewToViewport(
  pointerX: number,
  pointerY: number,
  width: number,
  height: number,
  marginPx = 24,
  topSafeOffsetPx = 88
): { x: number; y: number } {
  if (typeof window === "undefined") {
    return { x: pointerX, y: pointerY };
  }

  const halfW = width / 2;
  const halfH = height / 2;
  const minX = halfW + marginPx;
  const maxX = Math.max(minX, window.innerWidth - halfW - marginPx);
  const minY = halfH + topSafeOffsetPx;
  const maxY = Math.max(minY, window.innerHeight - halfH - marginPx);

  return {
    x: Math.min(maxX, Math.max(minX, pointerX)),
    y: Math.min(maxY, Math.max(minY, pointerY)),
  };
}
