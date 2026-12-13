"use client";

import { useEffect, useState } from "react";

export default function usePresence(
  active: boolean,
  exitDurationMs: number,
): boolean {
  const [present, setPresent] = useState(active);

  useEffect(() => {
    if (active) {
      const frame = requestAnimationFrame(() => setPresent(true));

      return () => cancelAnimationFrame(frame);
    }

    if (!present) {
      return;
    }

    const timer = setTimeout(() => setPresent(false), exitDurationMs);

    return () => clearTimeout(timer);
  }, [active, exitDurationMs, present]);

  return active || present;
}
