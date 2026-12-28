import { useState } from "react";
import { validateSave, type GameState } from "@zte/shared";
import { cloud, type CloudSession } from "../persistence/cloud";
import { words } from "./i18n";
import { save } from "../persistence/save";
export function CloudPanel({
  session,
  state,
  restore,
  playable = true,
  onBusy = () => {},
}: {
  session: CloudSession;
  state: GameState;
  restore: (state: GameState) => void;
  playable?: boolean;
  onBusy?: (busy: boolean) => void;
}) {
  const t = words[state.settings.language];
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    onBusy(true);
    setMessage("");
    try {
      await fn();
    } catch {
      setMessage(t.cloudError);
    } finally {
      setBusy(false);
      onBusy(false);
    }
  };
  if (!cloud.client)
    return (
      <p>{cloud.configurationError ? t.cloudConfigError : t.cloudDisabled}</p>
    );
  return (
    <div>
      <p>{t.cloudPrivacy}</p>
      <fieldset disabled={busy} style={{ border: 0, padding: 0 }}>
        {!session.userId ? (
          <>
            <label>
              {t.email}
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label>
              {t.password}
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            <button
              onClick={() =>
                void run(async () => {
                  const { error } = await cloud.client!.auth.signInWithPassword(
                    { email, password },
                  );
                  if (error) throw error;
                  setPassword("");
                })
              }
            >
              {t.signIn}
            </button>
            <button
              onClick={() =>
                void run(async () => {
                  const { error } = await cloud.client!.auth.signUp({
                    email,
                    password,
                  });
                  if (error) throw error;
                  setPassword("");
                  setMessage(t.checkEmail);
                })
              }
            >
              {t.signUp}
            </button>
          </>
        ) : (
          <>
            <p>{t.signedIn}</p>
            {!playable && (
              <>
                <p>{t.loadCloudHelp}</p>
                <button
                  onClick={() =>
                    void run(async () => {
                      const next = await session.loadCloud();
                      if (next) restore(next);
                      else setMessage(t.cloudEmpty);
                    })
                  }
                >
                  {t.loadCloud}
                </button>
              </>
            )}
            <button
              onClick={() =>
                void run(async () => {
                  await session.signOut();
                })
              }
            >
              {t.signOut}
            </button>
            {playable &&
              (!session.connected ? (
                <button
                  onClick={() =>
                    void run(async () => {
                      await save(state);
                      await session.connect();
                    })
                  }
                >
                  {t.connectCloud}
                </button>
              ) : (
                <>
                  <p role="status">
                    {t[`sync_${session.syncer?.status ?? "idle"}`]}
                  </p>
                  <button
                    onClick={() =>
                      void run(async () => {
                        await save(state);
                        await session.sync();
                      })
                    }
                  >
                    {t.syncNow}
                  </button>
                </>
              ))}
            {session.syncer?.status === "conflict" && (
              <div className="cloud-conflict">
                <h3>{t.cloudConflict}</h3>
                <p>{t.conflictHelp}</p>
                <p>
                  {t.localSave}: Rp{state.balance.toLocaleString()} ·{" "}
                  {Math.round(state.seconds)}s
                </p>
                <p>
                  {session.syncer.conflict ? t.cloudSave : t.cloudMissing}: Rp
                  {session.syncer.conflict?.state.balance.toLocaleString()} ·{" "}
                  {Math.round(session.syncer.conflict?.state.seconds ?? 0)}s · v
                  {session.syncer.conflict?.revision}
                </p>
                <button
                  onClick={() =>
                    void run(async () => {
                      await save(state);
                      await session.resolve("local");
                    })
                  }
                >
                  {t.keepLocal}
                </button>
                <button
                  disabled={!session.syncer.conflict}
                  onClick={() =>
                    void run(async () => {
                      await save(state);
                      const next = await session.resolve("cloud");
                      if (next) restore(next);
                    })
                  }
                >
                  {t.useCloud}
                </button>
              </div>
            )}
            {playable && (
              <button
                onClick={() =>
                  void run(async () => {
                    await session.recovery(state);
                    setMessage(t.recoverySaved);
                  })
                }
              >
                {t.cloudBackup}
              </button>
            )}
          </>
        )}
        {playable && (
          <button
            onClick={() =>
              void run(async () => {
                const next = validateSave(await session.restoreRecovery());
                await save(next);
                restore(next);
              })
            }
          >
            {t.restoreRecovery}
          </button>
        )}
      </fieldset>
      {session.error && <p role="status">{t.cloudError}</p>}
      {message && <p role="status">{message}</p>}
    </div>
  );
}
