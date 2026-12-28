import {
  cloudClient,
  cloudSavePort,
  uploadRecovery,
  type CloudClient,
} from "@zte/database";
import { CLOUD_SYNC_INTERVAL_MS, type GameState } from "@zte/shared";
import { SaveSynchronizer } from "@zte/game-core";
import {
  bindAccount,
  localSyncPort,
  readSlot,
  installCloudSnapshot,
} from "./local";
let client: CloudClient | null = null;
let configurationError = false;
try {
  client = cloudClient(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  );
} catch {
  configurationError = true;
}
export const cloud = { client, configurationError };
export class CloudSession {
  syncer: SaveSynchronizer | null = null;
  userId: string | null = null;
  connected = false;
  error = false;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private interval: ReturnType<typeof setInterval>;
  private disposeAuth: () => void = () => {};
  private disposed = false;
  private generation = 0;
  constructor(
    private changed: () => void,
    private client: CloudClient | null = cloud.client,
    private locks: LockManager | undefined = navigator.locks,
    private makePort = cloudSavePort,
  ) {
    if (this.client) {
      const { data } = this.client.auth.onAuthStateChange((_event, session) => {
        const id = session?.user.id ?? null;
        if (id !== this.userId) {
          this.disconnect();
          this.userId = id;
          this.changed();
        }
      });
      this.disposeAuth = () => data.subscription.unsubscribe();
    }
    this.interval = setInterval(() => void this.sync(), CLOUD_SYNC_INTERVAL_MS);
    window.addEventListener("zte:local-save", this.saved);
    window.addEventListener("online", this.saved);
  }
  private saved = () => {
    if (!this.connected || this.timer) return;
    this.timer = setTimeout(() => {
      this.timer = undefined;
      void this.sync();
    }, 5000);
  };
  async connect() {
    if (!this.client || !this.userId || this.disposed) return;
    if (!this.locks) {
      this.error = true;
      this.changed();
      throw new Error("Web Locks unavailable");
    }
    const id = this.userId;
    await bindAccount(id, () => !this.disposed && this.userId === id);
    if (this.disposed || this.userId !== id) return;
    this.syncer?.stop();
    const syncer: SaveSynchronizer = new SaveSynchronizer(
      id,
      localSyncPort(
        id,
        () => !this.disposed && this.userId === id && this.syncer === syncer,
      ),
      this.makePort(this.client, id),
      this.changed,
    );
    this.syncer = syncer;
    this.error = false;
    this.connected = true;
    this.changed();
    await this.sync();
  }
  private async locked<T>(run: () => Promise<T>): Promise<T | undefined> {
    // Without Web Locks, automatic multi-tab sync is unsafe. Keep local gameplay available.
    if (!this.locks) throw new Error("Cloud sync requires Web Locks support");
    return this.locks.request(
      "zte:cloud-sync",
      { ifAvailable: true },
      async (lock) => (lock ? run() : undefined),
    );
  }
  async sync() {
    if (!this.connected || !this.syncer || this.disposed) return;
    const syncer = this.syncer;
    try {
      await this.locked(async () => {
        if (this.syncer === syncer && !this.disposed) await syncer.sync();
      });
    } catch {
      this.error = true;
      this.changed();
    }
  }
  async resolve(choice: "local" | "cloud") {
    const syncer = this.syncer;
    if (!syncer) return null;
    return (
      (await this.locked(async () =>
        this.syncer === syncer && !this.disposed
          ? syncer.resolve(choice)
          : null,
      )) ?? null
    );
  }
  async loadCloud() {
    if (!this.client || !this.userId || this.disposed)
      throw new Error("Login required");
    this.disconnect();
    const id = this.userId,
      generation = this.generation;
    const active = () =>
      !this.disposed && this.userId === id && this.generation === generation;
    const port = this.makePort(this.client, id);
    const result = await this.locked(async () => {
      const remote = await port.read();
      if (!active()) throw new Error("Session changed");
      if (!remote) return null;
      return installCloudSnapshot(
        remote.state,
        {
          userId: id,
          baseRevision: remote.revision,
          lastSynced: JSON.stringify(remote.state),
        },
        active,
      );
    });
    if (result === undefined) throw new Error("Another tab is syncing");
    return result;
  }
  async recovery(state: GameState) {
    if (!this.client || !this.userId) throw new Error("Login required");
    return uploadRecovery(this.client, this.userId, state);
  }
  async restoreRecovery() {
    const raw = await readSlot("cloud-recovery");
    return raw;
  }
  private disconnect() {
    this.generation++;
    const previous = this.syncer;
    this.syncer = null;
    this.connected = false;
    this.error = false;
    clearTimeout(this.timer);
    this.timer = undefined;
    previous?.stop();
  }
  async signOut() {
    this.disconnect();
    this.changed();
    const result = await this.client?.auth.signOut({ scope: "local" });
    if (result?.error) throw result.error;
  }
  dispose() {
    this.disposed = true;
    this.disconnect();
    this.disposeAuth();
    clearInterval(this.interval);
    clearTimeout(this.timer);
    window.removeEventListener("zte:local-save", this.saved);
    window.removeEventListener("online", this.saved);
  }
}
