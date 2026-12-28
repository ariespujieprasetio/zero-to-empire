import { beforeEach, afterEach, it, expect, vi } from "vitest";
import { IDBFactory } from "fake-indexeddb";
import { fresh } from "@zte/game-core";
import type { CloudClient } from "@zte/database";
import { CloudSession } from "./cloud";
import { save, load } from "./save";
import { readSlot, writeSlots } from "./local";
beforeEach(() => {
  vi.stubGlobal("indexedDB", new IDBFactory());
  vi.stubGlobal("window", new EventTarget());
});
afterEach(() => vi.unstubAllGlobals());
function fixture(
  read: () => Promise<{
    state: ReturnType<typeof fresh>;
    revision: number;
    updatedAt: string;
  } | null>,
) {
  const client = {
    auth: {
      onAuthStateChange: () => ({
        data: { subscription: { unsubscribe() {} } },
      }),
    },
  } as unknown as CloudClient;
  const locks = {
    request: async (
      _name: unknown,
      _options: unknown,
      run: (lock: object) => unknown,
    ) => run({}),
  } as unknown as LockManager;
  const commit = vi.fn();
  const session = new CloudSession(
    () => {},
    client,
    locks,
    () => ({ read, commit }),
  );
  session.userId = "a";
  return { session, commit };
}
it("loads an existing cloud snapshot without uploading or creating placeholder progress", async () => {
  const remote = fresh("Cloud");
  const { session, commit } = fixture(async () => ({
    state: remote,
    revision: 7,
    updatedAt: "",
  }));
  try {
    expect(await session.loadCloud()).toEqual(remote);
    expect(await load()).toEqual(remote);
    expect(await readSlot("cloud-meta")).toMatchObject({
      userId: "a",
      baseRevision: 7,
    });
    expect(session.connected).toBe(false);
    expect(commit).not.toHaveBeenCalled();
  } finally {
    session.dispose();
  }
});
it("preserves local progress and pending metadata when cloud is empty or unavailable", async () => {
  const local = fresh("Local");
  await save(local);
  await writeSlots((s) => s.put({ pending: "preserve" }, "cloud-meta"));
  const read = vi
    .fn<() => Promise<null>>()
    .mockResolvedValueOnce(null)
    .mockRejectedValueOnce(Error("offline"));
  const { session } = fixture(read);
  try {
    expect(await session.loadCloud()).toBeNull();
    await expect(session.loadCloud()).rejects.toThrow("offline");
    expect(await load()).toEqual(local);
    expect(await readSlot("cloud-meta")).toEqual({ pending: "preserve" });
  } finally {
    session.dispose();
  }
});
it("archives local current and metadata when explicitly loading cloud", async () => {
  await save(fresh("Local"));
  await writeSlots((s) =>
    s.put({ userId: "b", baseRevision: 2 }, "cloud-meta"),
  );
  const { session } = fixture(async () => ({
    state: fresh("Cloud"),
    revision: 7,
    updatedAt: "",
  }));
  try {
    await session.loadCloud();
    expect((await load(true))?.name).toBe("Local");
    expect(await readSlot("load-recovery-meta")).toEqual({
      userId: "b",
      baseRevision: 2,
    });
  } finally {
    session.dispose();
  }
});
it("aborts a delayed response after signout/disposal without modifying local data", async () => {
  await save(fresh("Local"));
  let release!: () => void;
  const pending = new Promise<void>((resolve) => (release = resolve));
  const { session } = fixture(async () => {
    await pending;
    return { state: fresh("Cloud"), revision: 7, updatedAt: "" };
  });
  const operation = session.loadCloud();
  session.dispose();
  release();
  await expect(operation).rejects.toThrow("Session changed");
  expect((await load())?.name).toBe("Local");
  expect(await readSlot("cloud-meta")).toBeUndefined();
});
it("rejects loading when another tab owns the cloud lock", async () => {
  const client = {
    auth: {
      onAuthStateChange: () => ({
        data: { subscription: { unsubscribe() {} } },
      }),
    },
  } as unknown as CloudClient;
  const locks = {
    request: async (
      _name: unknown,
      _options: unknown,
      run: (lock: null) => unknown,
    ) => run(null),
  } as unknown as LockManager;
  const read = vi.fn();
  const session = new CloudSession(
    () => {},
    client,
    locks,
    () => ({ read, commit: vi.fn() }),
  );
  session.userId = "a";
  try {
    await expect(session.loadCloud()).rejects.toThrow("Another tab");
    expect(read).not.toHaveBeenCalled();
  } finally {
    session.dispose();
  }
});
