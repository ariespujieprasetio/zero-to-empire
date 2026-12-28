import {
  validateSave,
  type GameState,
  type SyncMeta,
  type CloudSnapshot,
  type CloudSavePort,
} from "@zte/shared";
export interface LocalSyncPort {
  state(): Promise<GameState | null>;
  meta(): Promise<SyncMeta | null>;
  setMeta(meta: SyncMeta): Promise<void>;
  recover(state: GameState): Promise<void>;
  replace(state: GameState, meta: SyncMeta): Promise<void>;
}
export type SyncStatus =
  | "idle"
  | "syncing"
  | "synced"
  | "offline"
  | "conflict"
  | "stopped";
/** Whole snapshot CAS: never sum balances, union inventory or replay domain commands. */
export class SaveSynchronizer {
  status: SyncStatus = "idle";
  conflict: CloudSnapshot | null = null;
  private busy = false;
  private active = true;
  constructor(
    readonly userId: string,
    private local: LocalSyncPort,
    private cloud: CloudSavePort,
    private changed: () => void = () => {},
    private id: () => string = () => globalThis.crypto.randomUUID(),
  ) {}
  stop() {
    this.active = false;
    this.status = "stopped";
    this.changed();
  }
  private report(status: SyncStatus) {
    if (this.active) {
      this.status = status;
      this.changed();
    }
  }
  async sync() {
    if (this.busy || !this.active || this.status === "conflict") return;
    this.busy = true;
    this.report("syncing");
    try {
      const meta = await this.local.meta();
      const localState = await this.local.state();
      if (!this.active) return;
      if (!meta || meta.userId !== this.userId || !localState) {
        this.report("idle");
        return;
      }
      if (!meta.pending) {
        const remote = await this.cloud.read();
        if (!this.active) return;
        if ((remote?.revision ?? 0) !== meta.baseRevision) {
          this.conflict = remote;
          this.report("conflict");
          return;
        }
        const validated = validateSave(localState);
        if (meta.lastSynced === JSON.stringify(validated)) {
          this.report("synced");
          return;
        }
        meta.pending = {
          expectedRevision: meta.baseRevision,
          operationId: this.id(),
          state: validated,
        };
        await this.local.setMeta(meta);
      }
      if (!this.active) return;
      const result = await this.cloud.commit(meta.pending);
      if (!this.active) return;
      if (result.status === "conflict") {
        this.conflict = await this.cloud.read();
        this.report("conflict");
        return;
      }
      const acknowledged = {
        userId: this.userId,
        baseRevision: result.revision,
        lastSynced: JSON.stringify(meta.pending.state),
      };
      await this.local.setMeta(acknowledged);
      this.report("synced");
    } catch {
      this.report("offline");
    } finally {
      this.busy = false;
    }
  }
  async resolve(choice: "local" | "cloud"): Promise<GameState | null> {
    if (this.busy || !this.active || this.status !== "conflict") return null;
    this.busy = true;
    try {
      const remote = await this.cloud.read();
      if (!this.active) return null;
      if ((remote?.revision ?? 0) !== (this.conflict?.revision ?? 0)) {
        this.conflict = remote;
        this.report("conflict");
        return null;
      }
      const meta = await this.local.meta();
      if (!this.active || meta?.userId !== this.userId) return null;
      if (choice === "cloud") {
        if (!remote) return null;
        const state = validateSave(remote.state);
        await this.local.replace(state, {
          userId: this.userId,
          baseRevision: remote.revision,
          lastSynced: JSON.stringify(state),
        });
        if (!this.active) return null;
        this.conflict = null;
        this.report("synced");
        return state;
      }
      if (remote) await this.local.recover(remote.state);
      const state = await this.local.state();
      if (!state || !this.active) return null;
      await this.local.setMeta({
        userId: this.userId,
        baseRevision: remote?.revision ?? 0,
        pending: {
          expectedRevision: remote?.revision ?? 0,
          operationId: this.id(),
          state: validateSave(state),
        },
      });
      this.conflict = null;
      this.report("idle");
    } catch {
      this.report("offline");
    } finally {
      this.busy = false;
    }
    if (this.active && choice === "local") await this.sync();
    return null;
  }
}
