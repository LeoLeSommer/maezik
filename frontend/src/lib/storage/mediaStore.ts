const DATABASE_NAME = "moazik";
const DATABASE_VERSION = 1;
const STORE_NAME = "media";
const MEDIA_PREFIX = "idb:";

export function isMediaRef(uri: string): boolean {
  return uri.startsWith(MEDIA_PREFIX);
}

export async function saveMedia(file: File): Promise<string> {
  try {
    const database = await openDatabase();
    const id = createId();

    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readwrite");

      transaction.objectStore(STORE_NAME).put(file, id);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });

    database.close();

    return `${MEDIA_PREFIX}${id}`;
  } catch {
    if (file.type.startsWith("image/")) {
      try {
        return await fileToDataUrl(file);
      } catch {
        return "";
      }
    }

    return typeof URL !== "undefined" &&
      typeof URL.createObjectURL === "function"
      ? URL.createObjectURL(file)
      : "";
  }
}

export async function loadMediaUrl(uri: string): Promise<string | null> {
  if (!isMediaRef(uri)) {
    return uri;
  }

  try {
    const database = await openDatabase();
    const id = uri.slice(MEDIA_PREFIX.length);

    const blob = await new Promise<unknown>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readonly");
      const request = transaction.objectStore(STORE_NAME).get(id);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    database.close();

    if (!(blob instanceof Blob)) {
      return null;
    }

    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

export async function deleteMedia(uri: string): Promise<void> {
  if (!isMediaRef(uri)) {
    return;
  }

  try {
    const database = await openDatabase();
    const id = uri.slice(MEDIA_PREFIX.length);

    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readwrite");

      transaction.objectStore(STORE_NAME).delete(id);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });

    database.close();
  } catch {
    // Best effort: media cleanup must not break the UI.
  }
}

function openDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("IndexedDB is unavailable"));
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;

      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("IndexedDB could not be opened"));
  });
}

function createId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
