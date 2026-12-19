const DB_NAME = 'peakybiller_offline_db';
const DB_VERSION = 1;
const LS_PREFIX = 'pb_app_v1_';

export const STORE_NAMES = [
  'products',
  'customers',
  'invoices',
  'stockMovements',
  'settings',
  'syncQueue',
] as const;

export type StoreName = (typeof STORE_NAMES)[number];

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        for (const name of STORE_NAMES) {
          if (!db.objectStoreNames.contains(name)) {
            db.createObjectStore(name, { keyPath: 'id' });
          }
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  return dbPromise;
}

export async function isIndexedDbAvailable(): Promise<boolean> {
  const db = await openDatabase();
  return db !== null;
}

export function readLocalStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(`${LS_PREFIX}${key}`);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeLocalStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(`${LS_PREFIX}${key}`, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export async function readCollection<T extends { id: string }>(
  storeName: StoreName,
  fallback: T[]
): Promise<T[]> {
  const db = await openDatabase();
  if (db) {
    try {
      const items = await new Promise<T[]>((resolve, reject) => {
        const tx = db.transaction(storeName, 'readonly');
        const store = tx.objectStore(storeName);
        const req = store.getAll();
        req.onsuccess = () => resolve((req.result as T[]) ?? []);
        req.onerror = () => reject(req.error);
      });
      if (items.length > 0) {
        writeLocalStorage(storeName, items);
        return items;
      }
    } catch {
      // Fallback to localStorage below
    }
  }

  const fromLs = readLocalStorage<T[]>(storeName, []);
  if (fromLs.length > 0) return fromLs;
  return fallback;
}

export async function writeCollection<T extends { id: string }>(
  storeName: StoreName,
  items: T[]
): Promise<void> {
  writeLocalStorage(storeName, items);
  const db = await openDatabase();
  if (!db) return;

  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      store.clear();
      for (const item of items) {
        store.put(item);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // localStorage copy is already persisted
  }
}

export async function clearAllOfflineStores(): Promise<void> {
  for (const name of STORE_NAMES) {
    try {
      window.localStorage.removeItem(`${LS_PREFIX}${name}`);
    } catch {
      // Ignore
    }
  }
  window.localStorage.removeItem(`${LS_PREFIX}lastSyncedAt`);

  const db = await openDatabase();
  if (!db) return;

  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction([...STORE_NAMES], 'readwrite');
      for (const name of STORE_NAMES) {
        tx.objectStore(name).clear();
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore
  }
}
