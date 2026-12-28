import { describe, it, expect } from "vitest";
import { fresh, command } from "./index.js";
import { SaveSynchronizer, type LocalSyncPort } from "./sync.js";
import type {
  CloudSavePort,
  CloudSnapshot,
  SyncMeta,
  GameState,
  CommitResult,
} from "@zte/shared";
function local() {
  let state = fresh();
  let meta: SyncMeta = { userId: "a", baseRevision: 0 };
  const recovery: GameState[] = [];
  return {
    get value() {
      return state;
    },
    get metadata() {
      return meta;
    },
    recovery,
    port: {
      state: async () => structuredClone(state),
      meta: async () => structuredClone(meta),
      setMeta: async (next: SyncMeta) => {
        meta = structuredClone(next);
      },
      recover: async (s: GameState) => {
        recovery.push(structuredClone(s));
      },
      replace: async (s: GameState, m: SyncMeta) => {
        recovery.push(state);
        state = structuredClone(s);
        meta = structuredClone(m);
      },
    } satisfies LocalSyncPort,
  };
}
function remote() {
  let current: CloudSnapshot | null = null;
  const operations = new Map<string, CommitResult>();
  let calls = 0;
  const port: CloudSavePort = {
    read: async () => structuredClone(current),
    commit: async (r) => {
      calls++;
      if (operations.has(r.operationId)) return operations.get(r.operationId)!;
      if (r.expectedRevision !== (current?.revision ?? 0))
        return { status: "conflict", revision: current!.revision };
      current = {
        revision: (current?.revision ?? 0) + 1,
        state: structuredClone(r.state),
        updatedAt: "test",
      };
      const result: CommitResult = {
        status: "saved",
        revision: current.revision,
      };
      operations.set(r.operationId, result);
      return result;
    },
  };
  return {
    port,
    remove() {
      current = null;
    },
    get current() {
      return current;
    },
    get calls() {
      return calls;
    },
  };
}
describe("whole-snapshot cloud sync", () => {
  it("can explicitly recreate a disappeared cloud slot without merging or replay", async () => {
    const l = local(),
      r = remote(),
      s = new SaveSynchronizer("a", l.port, r.port);
    await s.sync();
    r.remove();
    await s.sync();
    expect(s.status).toBe("conflict");
    expect(s.conflict).toBeNull();
    expect(await s.resolve("cloud")).toBeNull();
    await s.resolve("local");
    expect(s.status).toBe("synced");
    expect(r.current!.state.balance).toBe(500000);
  });
  it("does not replace local state if stopped while waiting for conflict metadata", async () => {
    const a = local(),
      b = local(),
      r = remote();
    await new SaveSynchronizer("a", a.port, r.port).sync();
    let delay = false;
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const port = {
      ...b.port,
      meta: async () => {
        if (delay) await gate;
        return b.port.meta();
      },
    };
    const s = new SaveSynchronizer("a", port, r.port);
    await s.sync();
    delay = true;
    const resolving = s.resolve("cloud");
    await new Promise((resolve) => setTimeout(resolve, 0));
    s.stop();
    release();
    await resolving;
    expect(b.recovery).toHaveLength(0);
    expect(s.status).toBe("stopped");
  });
  it("syncs once and does not upload unchanged snapshots", async () => {
    const l = local(),
      r = remote(),
      s = new SaveSynchronizer("a", l.port, r.port);
    await s.sync();
    await s.sync();
    expect(r.calls).toBe(1);
    expect(s.status).toBe("synced");
    expect(l.metadata.baseRevision).toBe(1);
  });
  it("retries the same persisted operation after lost response without duplicating money", async () => {
    const l = local(),
      r = remote();
    let first = true;
    const port = {
      ...r.port,
      commit: async (...args: Parameters<CloudSavePort["commit"]>) => {
        const reply = await r.port.commit(...args);
        if (first) {
          first = false;
          throw Error("lost ack");
        }
        return reply;
      },
    };
    const s = new SaveSynchronizer("a", l.port, port);
    await s.sync();
    expect(s.status).toBe("offline");
    const id = l.metadata.pending!.operationId;
    const reloaded = new SaveSynchronizer("a", l.port, port);
    await reloaded.sync();
    expect(r.current!.revision).toBe(1);
    expect(r.current!.state.balance).toBe(500000);
    expect(l.metadata.pending).toBeUndefined();
    expect(id).toBeTruthy();
  });
  it("detects two-device conflict and chooses cloud with recovery, never merges assets", async () => {
    const a = local(),
      b = local(),
      r = remote();
    const sa = new SaveSynchronizer("a", a.port, r.port),
      sb = new SaveSynchronizer("a", b.port, r.port);
    await sa.sync();
    command(b.value, "food");
    await sb.sync();
    expect(sb.status).toBe("conflict");
    expect(b.value.balance).toBe(482000);
    const selected = await sb.resolve("cloud");
    expect(selected!.balance).toBe(500000);
    expect(b.recovery[0].balance).toBe(482000);
    expect(b.value.food).toBe(1);
  });
  it("explicit keep-local creates a revision and preserves remote recovery", async () => {
    const a = local(),
      b = local(),
      r = remote();
    await new SaveSynchronizer("a", a.port, r.port).sync();
    command(b.value, "food");
    const s = new SaveSynchronizer("a", b.port, r.port);
    await s.sync();
    await s.resolve("local");
    expect(r.current!.revision).toBe(2);
    expect(r.current!.state.balance).toBe(482000);
    expect(b.recovery[0].balance).toBe(500000);
  });
  it("does not replace newer local progress when an older upload finishes", async () => {
    const l = local(),
      r = remote();
    let release!: () => void;
    const wait = new Promise<void>((resolve) => {
      release = resolve;
    });
    const port = {
      ...r.port,
      commit: async (...args: Parameters<CloudSavePort["commit"]>) => {
        await wait;
        return r.port.commit(...args);
      },
    };
    const s = new SaveSynchronizer("a", l.port, port);
    const task = s.sync();
    await new Promise((resolve) => setTimeout(resolve, 0));
    command(l.value, "food");
    release();
    await task;
    expect(l.value.balance).toBe(482000);
    expect(r.current!.state.balance).toBe(500000);
    await s.sync();
    expect(r.current!.state.balance).toBe(482000);
  });
  it("ignores late responses after signout and refuses another account metadata", async () => {
    const l = local(),
      r = remote();
    const wrong = new SaveSynchronizer("b", l.port, r.port);
    await wrong.sync();
    expect(r.calls).toBe(0);
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const s = new SaveSynchronizer("a", l.port, {
      ...r.port,
      read: async () => {
        await gate;
        return null;
      },
    });
    const task = s.sync();
    s.stop();
    release();
    await task;
    expect(r.calls).toBe(0);
    expect(s.status).toBe("stopped");
  });
  it("refuses an outdated conflict choice if the remote revision advances", async () => {
    const a = local(),
      b = local(),
      r = remote();
    const sa = new SaveSynchronizer("a", a.port, r.port),
      sb = new SaveSynchronizer("a", b.port, r.port);
    await sa.sync();
    await sb.sync();
    command(a.value, "food");
    await sa.sync();
    expect(await sb.resolve("cloud")).toBeNull();
    expect(sb.status).toBe("conflict");
    expect(b.value.balance).toBe(500000);
  });
});
