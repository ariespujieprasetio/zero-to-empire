import { beforeEach, it, expect } from "vitest";
import { IDBFactory } from "fake-indexeddb";
import { fresh } from "@zte/game-core";
import { save, load, restoreBackup } from "./save";
import { bindAccount, localSyncPort, readSlot, writeSlots } from "./local";
beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
it("backup recovery repairs the durable current slot before a subsequent load", async () => {
  const original = fresh("Original");
  await save(original);
  await save(fresh("Later"));
  await writeSlots((store) => store.put({ schemaVersion: 99 }, "current"));
  expect(await restoreBackup()).toEqual(original);
  expect(await load()).toEqual(original);
  expect(await load(true)).toEqual(original);
  expect(await readSlot("load-recovery")).toEqual({ schemaVersion: 99 });
});
it("backup recovery keeps displaced valid progress and invalid backups never alter current", async () => {
  await save(fresh("Older"));
  await save(fresh("Current"));
  await restoreBackup();
  expect((await load())?.name).toBe("Older");
  expect((await load(true))?.name).toBe("Current");
  await writeSlots((store) => store.put({ broken: true }, "backup"));
  await expect(restoreBackup()).rejects.toThrow();
  expect((await load())?.name).toBe("Older");
});
it("reads original v1 database without reset and adds metadata alongside it", async () => {
  const old = fresh("Legacy");
  await writeSlots((store) => store.put(old, "current"));
  await bindAccount("a");
  expect(await load()).toEqual(old);
  expect((await localSyncPort("a").meta())!.baseRevision).toBe(0);
});
it("backs up valid current save atomically and preserves backup on corrupt current", async () => {
  const a = fresh("A"),
    b = fresh("B");
  await save(a);
  await save(b);
  expect(await load(true)).toEqual(a);
  await writeSlots((store) => store.put({ bad: true }, "current"));
  await save(b);
  expect(await load(true)).toEqual(a);
});
it("restores cloud with an atomic local recovery snapshot", async () => {
  await save(fresh("Local"));
  await bindAccount("a");
  await localSyncPort("a").replace(fresh("Cloud"), {
    userId: "a",
    baseRevision: 2,
  });
  expect((await load())!.name).toBe("Cloud");
  expect((await load(true))!.name).toBe("Local");
  expect(((await readSlot("cloud-recovery")) as { name: string }).name).toBe(
    "Local",
  );
});
it("account rebinding rejects writes from previous sessions", async () => {
  await bindAccount("a");
  const a = localSyncPort("a");
  await bindAccount("b");
  await expect(a.setMeta({ userId: "a", baseRevision: 10 })).rejects.toThrow();
  expect((await a.meta())!.userId).toBe("b");
});
it("aborts pending IndexedDB replacement when its session stops", async () => {
  await save(fresh("Local"));
  await bindAccount("a");
  let active = true;
  const port = localSyncPort("a", () => active);
  const pending = port.replace(fresh("Cloud"), {
    userId: "a",
    baseRevision: 1,
  });
  active = false;
  await expect(pending).rejects.toThrow();
  expect((await load())!.name).toBe("Local");
});
it("rejects corrupt sync metadata without affecting the game save", async () => {
  await save(fresh("Local"));
  await writeSlots((store) =>
    store.put({ userId: "a", baseRevision: -1 }, "cloud-meta"),
  );
  await expect(localSyncPort("a").meta()).rejects.toThrow();
  expect((await load())!.balance).toBe(500000);
});
