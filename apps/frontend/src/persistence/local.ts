import { validateSave, validateSyncMeta } from "@zte/shared";
import type { LocalSyncPort } from "@zte/game-core";
export const open = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const r = indexedDB.open("zero-to-empire", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("slots");
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.onblocked = () =>
      reject(new Error("Close other tabs before opening save"));
  });
export async function readSlot(key: string): Promise<unknown> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("slots", "readonly");
    const r = tx.objectStore("slots").get(key);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    tx.oncomplete = () => db.close();
  });
}
export async function writeSlots(write: (store: IDBObjectStore) => void) {
  const db = await open();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction("slots", "readwrite");
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onabort = tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error("Save aborted"));
    };
    try {
      write(tx.objectStore("slots"));
    } catch (e) {
      tx.abort();
      reject(e);
    }
  });
}
export async function bindAccount(
  userId: string,
  active: () => boolean = () => true,
) {
  await writeSlots((store) => {
    const r = store.get("cloud-meta");
    r.onsuccess = () => {
      if (!active()) {
        store.transaction.abort();
        return;
      }
      if (r.result?.userId !== userId)
        store.put({ userId, baseRevision: 0 }, "cloud-meta");
    };
  });
}
/** Atomically install an explicitly selected remote snapshot and its revision. */
export async function installCloudSnapshot(
  state: unknown,
  meta: unknown,
  active: () => boolean,
) {
  const validated = validateSave(state),
    validatedMeta = validateSyncMeta(meta);
  await writeSlots((store) => {
    const current = store.get("current");
    current.onsuccess = () => {
      if (!active()) {
        store.transaction.abort();
        return;
      }
      if (current.result) {
        store.put(current.result, "load-recovery");
        try {
          store.put(validateSave(current.result), "backup");
        } catch {
          /* retain valid backup */
        }
      }
      const metadata = store.get("cloud-meta");
      metadata.onsuccess = () => {
        if (!active()) {
          store.transaction.abort();
          return;
        }
        if (metadata.result) store.put(metadata.result, "load-recovery-meta");
        store.put(validated, "current");
        store.put(validatedMeta, "cloud-meta");
      };
    };
  });
  return validated;
}
export function localSyncPort(
  userId: string,
  active: () => boolean = () => true,
): LocalSyncPort {
  const ownedWrite = (apply: (store: IDBObjectStore) => void) =>
    writeSlots((store) => {
      const r = store.get("cloud-meta");
      r.onsuccess = () => {
        if (!active() || r.result?.userId !== userId) {
          store.transaction.abort();
          return;
        }
        apply(store);
      };
    });
  return {
    async state() {
      const s = await readSlot("current");
      return s ? validateSave(s) : null;
    },
    async meta() {
      const raw = await readSlot("cloud-meta");
      return raw ? validateSyncMeta(raw) : null;
    },
    async setMeta(meta) {
      const validated = validateSyncMeta(meta);
      if (validated.userId !== userId) throw new Error("Account mismatch");
      await ownedWrite((store) =>
        store.put(structuredClone(validated), "cloud-meta"),
      );
    },
    async recover(state) {
      await ownedWrite((store) =>
        store.put(validateSave(state), "cloud-recovery"),
      );
    },
    async replace(state, meta) {
      const validated = validateSave(state);
      const validatedMeta = validateSyncMeta(meta);
      if (validatedMeta.userId !== userId) throw new Error("Account mismatch");
      await ownedWrite((store) => {
        const previous = store.get("current");
        previous.onsuccess = () => {
          if (!active()) {
            store.transaction.abort();
            return;
          }
          if (previous.result) {
            store.put(previous.result, "cloud-recovery");
            try {
              store.put(validateSave(previous.result), "backup");
            } catch {
              /* Retain last valid backup. */
            }
          }
          store.put(validated, "current");
          store.put(validatedMeta, "cloud-meta");
        };
      });
    },
  };
}
