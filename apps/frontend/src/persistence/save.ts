import { validateSave, type GameState } from "../domain/game";
import { open, writeSlots } from "./local";
/** Read and promote backup in one transaction; reload never depends on autosave. */
export async function restoreBackup(): Promise<GameState | null> {
  let restored: GameState | null = null;
  await writeSlots((store) => {
    const backup = store.get("backup");
    backup.onsuccess = () => {
      if (!backup.result) return;
      try {
        restored = validateSave(backup.result);
      } catch {
        store.transaction.abort();
        return;
      }
      const current = store.get("current");
      current.onsuccess = () => {
        if (current.result) {
          store.put(current.result, "load-recovery");
          try {
            store.put(validateSave(current.result), "backup");
          } catch {
            /* retain valid backup */
          }
        }
        store.put(restored, "current");
      };
    };
  });
  return restored;
}
export async function save(state: GameState) {
  const snapshot = validateSave(structuredClone(state));
  const db = await open();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction("slots", "readwrite");
    const store = tx.objectStore("slots");
    const old = store.get("current");
    old.onsuccess = () => {
      if (old.result) {
        try {
          store.put(validateSave(old.result), "backup");
        } catch {
          /* Preserve last valid backup when current is corrupt. */
        }
      }
      store.put(snapshot, "current");
    };
    tx.oncomplete = () => {
      db.close();
      if (typeof window !== "undefined")
        window.dispatchEvent(new Event("zte:local-save"));
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
    tx.onabort = () => {
      db.close();
      reject(tx.error ?? new Error("Save aborted"));
    };
  });
}
export async function load(backup = false): Promise<GameState | null> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("slots", "readonly");
    const r = tx.objectStore("slots").get(backup ? "backup" : "current");
    r.onsuccess = () => {
      try {
        resolve(r.result ? validateSave(r.result) : null);
      } catch (e) {
        reject(e);
      }
    };
    r.onerror = () => reject(r.error);
    tx.oncomplete = () => db.close();
  });
}
