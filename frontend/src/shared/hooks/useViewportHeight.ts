"use client";

import { useSyncExternalStore } from "react";

const DEFAULT_HEIGHT = 900;

function subscribe(callback: () => void) {
  window.addEventListener("resize", callback);

  return () => window.removeEventListener("resize", callback);
}

function getSnapshot() {
  return window.innerHeight;
}

function getServerSnapshot() {
  return DEFAULT_HEIGHT;
}

export default function useViewportHeight(): number {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
