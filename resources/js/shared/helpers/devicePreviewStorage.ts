export const DEVICE_PREVIEW_STORAGE_KEY = "maezik.device-preview";

type LocalStorageLike = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
};

export function loadMobilePreview(): boolean {
  const storage = getLocalStorage();

  if (!storage) {
    return false;
  }

  try {
    return storage.getItem(DEVICE_PREVIEW_STORAGE_KEY) === "mobile";
  } catch {
    return false;
  }
}

export function saveMobilePreview(enabled: boolean): void {
  const storage = getLocalStorage();

  if (!storage) {
    return;
  }

  try {
    storage.setItem(DEVICE_PREVIEW_STORAGE_KEY, enabled ? "mobile" : "desktop");
  } catch {
    // Best effort: quota or private-mode failures must not break the UI.
  }
}

function getLocalStorage(): LocalStorageLike | null {
  return (
    (globalThis as { localStorage?: LocalStorageLike }).localStorage ?? null
  );
}
