import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  command,
  isOpen,
  type Pace,
  fresh,
  validateSave,
  type Action,
  type GameState,
} from "./domain/game";
import { World, places, type Place } from "./game/world";
import { load, save, restoreBackup } from "./persistence/save";
import { CloudSession } from "./persistence/cloud";
import { Phone } from "./ui/Phone";
import { Careers } from "./ui/Careers";
import { Businesses } from "./ui/Businesses";
import { ProgressionPanel } from "./ui/Progression";
import { progression, isDriving } from "@zte/game-core";
import { DistrictPanel, DistrictStatus } from "./ui/District";
import { CloudPanel } from "./ui/CloudPanel";
import { words, type Word } from "./ui/i18n";
import "./style.css";
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  void navigator.serviceWorker.register("/sw.js").catch(() => {
    /* Offline caching is optional; IndexedDB gameplay still works. */
  });
}

function App() {
  const [state, setState] = useState<GameState>(() => fresh());
  const [, refresh] = useState(0);
  const [pace, setPace] = useState<Pace>("run");
  const [screen, setScreen] = useState("main");
  const [busy, setBusyState] = useState(false);
  const busyRef = useRef(false);
  const setBusy = (value: boolean) => {
    busyRef.current = value;
    setBusyState(value);
  };
  const [started, setStarted] = useState(false);
  const [near, setNear] = useState<Place | null>(null);
  const [notice, setNoticeText] = useState("");
  const [noticeRevision, setNoticeRevision] = useState(0);
  const setNotice = (message: string) => {
    setNoticeText(message);
    setNoticeRevision((revision) => revision + 1);
  };
  const [fatal, setFatal] = useState(false);
  const [ready, setReady] = useState(false);
  const cloudSession = useRef<CloudSession | null>(null);
  useEffect(() => {
    const session = new CloudSession(() => refresh((v) => v + 1));
    cloudSession.current = session;
    return () => {
      session.dispose();
      cloudSession.current = null;
    };
  }, []);
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<World | null>(null);
  const currentScreen = useRef(screen);
  currentScreen.current = screen;
  const stateRef = useRef(state);
  stateRef.current = state;
  const t = (key: Word) => words[state.settings.language][key];
  const money = (n: number) =>
    new Intl.NumberFormat(
      state.settings.language === "id" ? "id-ID" : "en-US",
      { style: "currency", currency: "IDR", maximumFractionDigits: 0 },
    ).format(n);
  const persist = async () => {
    if (busyRef.current) return;
    try {
      await save(stateRef.current);
      setNotice(words[stateRef.current.settings.language].saved);
    } catch {
      setNotice(words[stateRef.current.settings.language].storageError);
    }
  };
  useEffect(() => {
    if (!started || !canvas.current) return;
    let w: World;
    try {
      w = new World(
        canvas.current,
        state,
        () => refresh((v) => v + 1),
        setNear,
        () => setFatal(true),
      );
      world.current = w;
      w.pace = pace;
      w.setPaused(true);
      w.scene.executeWhenReady(() => {
        if (!w.disposed) setReady(true);
      });
    } catch (e) {
      console.error(e);
      setFatal(true);
      return;
    }
    return () => {
      w.dispose();
      world.current = null;
    };
  }, [started, state]);
  useEffect(() => {
    world.current?.setPaused(!ready || screen !== "" || busy);
  }, [screen, busy, ready]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (busyRef.current) {
        if (["Escape", "Tab"].includes(e.key)) e.preventDefault();
        return;
      }
      if (
        (e.target as HTMLElement).matches("input,select,textarea") ||
        e.repeat
      )
        return;
      const k = e.key.toLowerCase();
      if (k === "tab") {
        e.preventDefault();
        if (started) setScreen((s) => (s === "phone" ? "" : "phone"));
      }
      if (k === "escape" && started) setScreen((s) => (s ? "" : "pause"));
      if (k === "c" && currentScreen.current === "")
        world.current?.toggleCamera();
      if (k === "f" && currentScreen.current === "")
        setScreen(
          isDriving(stateRef.current) || !near ? "life" : "interaction",
        );
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [near, started]);
  useEffect(() => {
    if (!started) return;
    const timer = setInterval(() => {
      void persist();
    }, 30000);
    const hide = () => {
      if (!busyRef.current && (document.hidden || !document.hasFocus())) {
        setScreen("pause");
        void persist();
      }
    };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("blur", hide);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("blur", hide);
    };
  }, [started]);
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNoticeText(""), 3500);
    return () => clearTimeout(id);
  }, [notice, noticeRevision]);
  const act = (action: Action) => {
    const allowed =
      (action === "rest" && near === "park") ||
      (action === "food" &&
        near !== null &&
        ["warung", "store"].includes(near) &&
        isOpen(near, state.seconds)) ||
      action === "eat" ||
      action === "pauseJob" ||
      (near === "coffee" &&
        isOpen("coffee", state.seconds) &&
        ["apply", "pickup", "food", "routineCourier"].includes(action)) ||
      (near === "kos" && ["rent", "sleep"].includes(action)) ||
      (near === "warehouse" && action === "deliver");
    if (!allowed || !command(state, action)) {
      setNotice(t("failed"));
      return;
    }
    refresh((v) => v + 1);
    void persist();
  };
  const adopt = (s: GameState) => {
    stateRef.current = s;
    setReady(false);
    setFatal(false);
    setNear(null);
    setState(s);
    setStarted(true);
    setScreen("");
  };
  const begin = async () => {
    if (busyRef.current) return;
    setBusy(true);
    state.name = state.name.trim() || "Perantau";
    const s = fresh(state.name, state.appearance, state.background);
    s.settings = { ...state.settings };
    s.avatar = state.avatar
      ? { ...state.avatar }
      : { skin: "warm", hair: "short" };
    try {
      await save(s);
      adopt(s);
    } catch {
      setNotice(t("storageError"));
    } finally {
      setBusy(false);
    }
  };
  const restore = async (backup = false) => {
    if (busyRef.current) return;
    setBusy(true);
    try {
      const s = backup ? await restoreBackup() : await load();
      if (!s) {
        setNotice(t("empty"));
        return;
      }
      adopt(s);
    } catch {
      setNotice(t("storageError"));
    } finally {
      setBusy(false);
    }
  };
  const exportSave = () => {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(state)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "zero-to-empire-save.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const importSave = async (file?: File) => {
    if (!file || busyRef.current) return;
    setBusy(true);
    try {
      if (file.size > 2e6) throw Error("size");
      const s = validateSave(JSON.parse(await file.text()));
      await save(s);
      adopt(s);
    } catch {
      setNotice(t("storageError"));
    } finally {
      setBusy(false);
    }
  };
  const objective = state.jobPaused
    ? "pausedJob"
    : state.job === "none"
      ? "objectiveApply"
      : state.job === "accepted"
        ? "objectivePickup"
        : state.job === "carrying"
          ? "objectiveDeliver"
          : "objectiveDone";
  const button = (key: Word, fn: () => void, extra = "") => (
    <button className={extra} onClick={fn} disabled={busy}>
      {t(key)}
    </button>
  );
  const setting = (
    <>
      <label>
        {t("language")}
        <select
          value={state.settings.language}
          onChange={(e) => {
            state.settings.language = e.target.value as "id" | "en";
            document.documentElement.lang = state.settings.language;
            refresh((v) => v + 1);
          }}
        >
          <option value="id">Indonesia</option>
          <option value="en">English</option>
        </select>
      </label>
      <label>
        {t("quality")}
        <select
          value={state.settings.quality}
          onChange={(e) => {
            state.settings.quality = e.target.value as
              | "low"
              | "medium"
              | "high";
            world.current?.applyQuality();
            refresh((v) => v + 1);
          }}
        >
          {(["low", "medium", "high"] as const).map((q) => (
            <option key={q} value={q}>
              {t(q)}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t("sensitivity")}
        <input
          aria-label={t("sensitivity")}
          type="range"
          min="0.2"
          max="3"
          step="0.1"
          value={state.settings.sensitivity}
          onChange={(e) => {
            state.settings.sensitivity = +e.target.value;
            refresh((v) => v + 1);
          }}
        />
      </label>
      <label>
        {t("cameraFollow")}
        <input
          type="checkbox"
          checked={state.settings.cameraFollow !== false}
          onChange={(e) => {
            state.settings.cameraFollow = e.target.checked;
            refresh((v) => v + 1);
          }}
        />
      </label>
      {(["invert", "reducedMotion"] as const).map((key) => (
        <label key={key}>
          {t(key === "invert" ? "invert" : "motion")}
          <input
            type="checkbox"
            checked={state.settings[key]}
            onChange={(e) => {
              state.settings[key] = e.target.checked;
              refresh((v) => v + 1);
            }}
          />
        </label>
      ))}
      <label>
        {t("forward")}
        <input
          maxLength={1}
          value={state.settings.forward}
          onChange={(e) => {
            if (
              /^[a-z]$/i.test(e.target.value) &&
              !["a", "s", "d", "e", "c", "q", "f"].includes(
                e.target.value.toLowerCase(),
              )
            )
              state.settings.forward = e.target.value.toLowerCase();
            refresh((v) => v + 1);
          }}
        />
      </label>
      <p className="muted">{t("controls")}</p>
      <p className="muted">{t("cameraHelp")}</p>
    </>
  );
  return (
    <main data-reduced-motion={state.settings.reducedMotion}>
      <canvas ref={canvas} aria-label="Nusantara City 3D" />
      {!started && <div className="menu-backdrop" />}
      {started && ready && !fatal && (
        <>
          <header className="hud">
            <div>
              <small>
                {progression(state).region === "town"
                  ? t("district")
                  : progression(state).region === "harbor"
                    ? "TELUK RANTING"
                    : "RUMAH / HOME"}
              </small>
              <strong>
                {t("day")} {Math.floor(state.seconds / 3600) + 1}{" "}
                <span>
                  ·{" "}
                  {String(Math.floor((state.seconds % 3600) / 150)).padStart(
                    2,
                    "0",
                  )}
                  :
                  {String(Math.floor((state.seconds % 150) / 2.5)).padStart(
                    2,
                    "0",
                  )}
                </span>
              </strong>
            </div>
            <div className="cash">
              <DistrictStatus state={state} />
              <small>{t("balance")}</small>
              <strong data-testid="balance">{money(state.balance)}</strong>
            </div>
          </header>
          <aside className="objective">
            {state.progression?.driving && (
              <p data-testid="driving-status">
                {state.progression.driving} ·{" "}
                {state.settings.language === "id" ? "Bahan bakar" : "Fuel"}{" "}
                {state.progression.vehicles[
                  state.progression.driving
                ]!.fuel.toFixed(0)}
                % · F /{" "}
                {state.settings.language === "id"
                  ? "Kehidupan untuk turun"
                  : "Life to dismount"}
              </p>
            )}
            <small>
              {progression(state).region === "town"
                ? "01 / NUSANTARA CITY"
                : progression(state).region === "harbor"
                  ? "02 / TELUK RANTING"
                  : "RUMAH / HOME"}
            </small>
            <p>
              {progression(state).region === "town"
                ? t(objective)
                : progression(state).region === "harbor"
                  ? state.settings.language === "id"
                    ? "Dermaga (70,-10): pulang gratis melalui Kehidupan. Apartemen (76,-3)."
                    : "Dock (70,-10): return free through Life. Apartment (76,-3)."
                  : state.settings.language === "id"
                    ? "F / Kehidupan: istirahat, keluarga, dan keluar rumah."
                    : "F / Life: rest, family time and exit home."}
            </p>
            {state.tutorial && progression(state).region === "town" && (
              <>
                <p className="muted">{t("tutorial")}</p>
                {button("skip", () => {
                  state.tutorial = false;
                  refresh((v) => v + 1);
                })}
              </>
            )}
          </aside>
          <div className="needs">
            {(["hunger", "energy", "health"] as const).map((n) => (
              <label key={n}>
                {t(n)} <b>{Math.round(state[n])}</b>
                <meter min="0" max="100" value={state[n]} />
              </label>
            ))}
          </div>
          <div className="minimap" aria-label={t("map")}>
            <div className="map-road" />
            {progression(state).region === "town" &&
              Object.entries(places).map(([id, p]) => (
                <i
                  key={id}
                  style={{
                    left: `${50 + p.x * 2}%`,
                    bottom: `${50 + p.z * 1.3}%`,
                  }}
                  title={t(id as Place)}
                >
                  {id === "coffee" ? "☕" : id === "kos" ? "⌂" : "▣"}
                </i>
              ))}
            <b
              style={{
                left: `${50 + (state.position.x - (progression(state).region === "harbor" ? 70 : progression(state).region === "home" ? 140 : 0)) * 2}%`,
                bottom: `${50 + state.position.z * 1.3}%`,
              }}
            >
              ●
            </b>
            <small>N ↑</small>
          </div>
          <nav className="toolbar">
            <button onClick={() => setScreen("life")}>
              {state.settings.language === "id" ? "Kehidupan" : "Life"}
            </button>
            {button("phone", () => setScreen("phone"))}
            {button("camera", () => {
              world.current?.toggleCamera();
              refresh((v) => v + 1);
            })}
            <button
              onClick={() => {
                const next: Pace =
                  pace === "run"
                    ? "sprint"
                    : pace === "sprint"
                      ? "walk"
                      : "run";
                setPace(next);
                if (world.current) world.current.pace = next;
              }}
            >
              {t(pace)}
            </button>
            {button("pause", () => setScreen("pause"))}
          </nav>
          {!screen && (
            <>
              <div className="crosshair">·</div>
              {near && !isDriving(state) && (
                <button
                  className="interact"
                  onClick={() => setScreen("interaction")}
                >
                  F · {t("interact")} · {t(near)}
                </button>
              )}
              <div
                className="joystick"
                aria-label="Joystick"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  const r = e.currentTarget.getBoundingClientRect();
                  world.current!.joystick = {
                    x: Math.max(
                      -1,
                      Math.min(1, (e.clientX - r.left - r.width / 2) / 40),
                    ),
                    y: Math.max(
                      -1,
                      Math.min(1, (e.clientY - r.top - r.height / 2) / 40),
                    ),
                  };
                }}
                onPointerMove={(e) => {
                  if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
                  const r = e.currentTarget.getBoundingClientRect();
                  world.current!.joystick = {
                    x: Math.max(
                      -1,
                      Math.min(1, (e.clientX - r.left - r.width / 2) / 40),
                    ),
                    y: Math.max(
                      -1,
                      Math.min(1, (e.clientY - r.top - r.height / 2) / 40),
                    ),
                  };
                }}
                onPointerUp={() => {
                  world.current!.joystick = { x: 0, y: 0 };
                }}
                onPointerCancel={() => {
                  world.current!.joystick = { x: 0, y: 0 };
                }}
              >
                <span />
              </div>
              <div className="desktop-help">{t("controls")}</div>
            </>
          )}
        </>
      )}
      {screen && (
        <div className="veil">
          <section
            className={`panel ${screen === "main" ? "title-panel" : ""}`}
            role="dialog"
            aria-modal="true"
          >
            <fieldset className="panel-actions" disabled={busy}>
              {screen === "main" && (
                <>
                  <small>{t("development")}</small>
                  <h1>
                    ZERO
                    <br />
                    <em>TO EMPIRE</em>
                  </h1>
                  <p>{t("title")}</p>
                  <div className="actions">
                    {button("new", () => setScreen("create"), "primary")}
                    {button("continue", () => void restore())}
                    {button("loadGame", () => setScreen("load"))}
                    {button("loginMenu", () => setScreen("cloud"))}
                    {button("guest", () => {
                      void (async () => {
                        try {
                          await cloudSession.current?.signOut();
                          setScreen("create");
                        } catch {
                          setNotice(t("cloudError"));
                        }
                      })();
                    })}
                    {button("settings", () => setScreen("settings"))}
                  </div>
                </>
              )}
              {screen === "load" && (
                <>
                  <h2>{t("loadGame")}</h2>
                  {!started && button("cloud", () => setScreen("cloud"))}
                  {button("continue", () => void restore())}
                  {button("backup", () => void restore(true))}
                  <label className="file">
                    {t("import")}
                    <input
                      type="file"
                      accept="application/json"
                      onChange={(e) => void importSave(e.target.files?.[0])}
                    />
                  </label>
                  {button("back", () => setScreen(started ? "pause" : "main"))}
                </>
              )}
              {screen === "create" && (
                <>
                  <small>NUSANTARA CITY / 01</small>
                  <h2>{t("new")}</h2>
                  <label>
                    {t("name")}
                    <input
                      maxLength={24}
                      value={state.name}
                      onChange={(e) => {
                        state.name = e.target.value;
                        refresh((v) => v + 1);
                      }}
                    />
                  </label>
                  <label>
                    {t("appearance")}
                    <select
                      value={state.appearance}
                      onChange={(e) => {
                        state.appearance = e.target
                          .value as GameState["appearance"];
                        refresh((v) => v + 1);
                      }}
                    >
                      <option value="teal">{t("teal")}</option>
                      <option value="amber">{t("amber")}</option>
                    </select>
                  </label>
                  <select
                    aria-label="Background"
                    value={state.background}
                    onChange={(e) => {
                      state.background = e.target
                        .value as GameState["background"];
                      refresh((v) => v + 1);
                    }}
                  >
                    <option value="traveler">{t("traveler")}</option>
                    <option value="local">{t("local")}</option>
                  </select>
                  {(["skin", "hair"] as const).map((key) => (
                    <label key={key}>
                      {t(key)}
                      <select
                        value={
                          state.avatar?.[key] ??
                          (key === "skin" ? "warm" : "short")
                        }
                        onChange={(e) => {
                          state.avatar = {
                            skin: "warm",
                            hair: "short",
                            ...state.avatar,
                            [key]: e.target.value,
                          };
                          refresh((v) => v + 1);
                        }}
                      >
                        {(key === "skin"
                          ? (["warm", "deep"] as const)
                          : (["short", "long"] as const)
                        ).map((value) => (
                          <option key={value} value={value}>
                            {t(value)}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                  <p className="muted">
                    {t(state.background === "local" ? "communication" : "xp")}:
                    +15 XP · {money(500000)}
                  </p>
                  <p className="muted">{t("confirmNew")}</p>
                  {button("start", begin, "primary")}
                  {button("back", () => setScreen("main"))}
                </>
              )}
              {screen === "settings" && (
                <>
                  <h2>{t("settings")}</h2>
                  {setting}
                  {button("back", () => {
                    if (started) void persist();
                    setScreen(started ? "pause" : "main");
                  })}
                </>
              )}
              {screen === "pause" && (
                <>
                  <h2>{t("pause")}</h2>
                  {button("cloud", () => setScreen("cloud"))}
                  {button("resume", () => setScreen(""), "primary")}
                  {button("save", () => void persist())}
                  {button("loadGame", () => setScreen("load"))}
                  {button("recoverPosition", () => {
                    world.current?.recoverPosition();
                    void persist();
                    setScreen("");
                  })}
                  {button("settings", () => setScreen("settings"))}
                  {button("export", exportSave)}
                  <label className="file">
                    {t("import")}
                    <input
                      type="file"
                      accept="application/json"
                      onChange={(e) => void importSave(e.target.files?.[0])}
                    />
                  </label>
                  {button("backup", () => void restore(true))}
                  {button("pointer", () => {
                    setScreen("");
                    void canvas.current?.requestPointerLock();
                  })}
                  <p className="muted">{t("controls")}</p>
                </>
              )}
              {screen === "cloud" && cloudSession.current && (
                <>
                  <h2>{t("cloud")}</h2>
                  <CloudPanel
                    onBusy={setBusy}
                    playable={started}
                    session={cloudSession.current}
                    state={state}
                    restore={(s) => {
                      adopt(s);
                    }}
                  />
                  {!started && <p>{t("accountMenuHelp")}</p>}
                  {button("back", () => setScreen(started ? "pause" : "main"))}
                </>
              )}
              {screen === "life" && (
                <>
                  <ProgressionPanel
                    state={state}
                    changed={() => {
                      world.current?.syncPosition();
                      refresh((v) => v + 1);
                      void persist();
                    }}
                  />
                  {button("close", () => setScreen(""), "primary")}
                </>
              )}
              {screen === "phone" && (
                <>
                  <Phone
                    state={state}
                    act={act}
                    changed={() => {
                      world.current?.syncPosition();
                      refresh((v) => v + 1);
                      void persist();
                    }}
                    settings={() => setScreen("settings")}
                  />
                  {button("close", () => setScreen(""), "primary")}
                </>
              )}
              {screen === "interaction" && near && (
                <>
                  <small>{t("district")}</small>
                  <h2>{t(near)}</h2>
                  <details>
                    <summary>
                      {state.settings.language === "id"
                        ? "Properti, hubungan & kendaraan"
                        : "Property, relationships & vehicles"}
                    </summary>
                    <ProgressionPanel
                      state={state}
                      changed={() => {
                        world.current?.syncPosition();
                        refresh((v) => v + 1);
                        void persist();
                      }}
                    />
                  </details>
                  {!isOpen(near, state.seconds) && <p>{t("closedHelp")}</p>}
                  {near === "coffee" && isOpen(near, state.seconds) && (
                    <>
                      <h3>{t("intro")}</h3>
                      <p>{t("dialog")}</p>
                      {(state.job === "none" || state.job === "delivered") &&
                        button("apply", () => act("apply"), "primary")}
                      {state.job === "accepted" &&
                        button("pickup", () => act("pickup"), "primary")}
                      {state.job === "accepted" && (
                        <button
                          disabled={state.deliveries < 6}
                          onClick={() => act("routineCourier")}
                        >
                          {state.settings.language === "id"
                            ? "Rute kurir terlatih · perlu 6 pengiriman · 2 jam · energi 18 · upah 2/3"
                            : "Trained courier route · requires 6 deliveries · 2 hours · 18 energy · 2/3 wages"}
                        </button>
                      )}
                      {button("food", () => act("food"))}
                    </>
                  )}
                  {near === "warehouse" && (
                    <>
                      <p>{t(objective)}</p>
                      {state.job === "carrying" &&
                        button("deliver", () => act("deliver"), "primary")}
                    </>
                  )}
                  {["warung", "store"].includes(near) &&
                    isOpen(near, state.seconds) &&
                    button("food", () => act("food"))}
                  {near === "park" && button("rest", () => act("rest"))}
                  <Businesses
                    state={state}
                    venue={near}
                    changed={() => {
                      refresh((v) => v + 1);
                      void persist();
                    }}
                  />
                  {near === "kos" &&
                    (state.rentedUntil > state.seconds
                      ? button("sleep", () => act("sleep"))
                      : button("rent", () => act("rent"), "primary"))}
                  {Math.abs(places[near].x) > 20 && (
                    <DistrictPanel
                      state={state}
                      venue={near}
                      changed={() => {
                        world.current?.syncPosition();
                        if (near === "busSouth" || near === "busNorth")
                          setScreen("");
                        refresh((v) => v + 1);
                        void persist();
                      }}
                    />
                  )}
                  {["coffee", "warehouse", "store", "warung"].includes(
                    near,
                  ) && (
                    <Careers
                      state={state}
                      venue={near}
                      changed={() => {
                        refresh((v) => v + 1);
                        void persist();
                      }}
                    />
                  )}
                  {button("close", () => setScreen(""))}
                </>
              )}
            </fieldset>
            {busy && <p role="status">{t("working")}</p>}
          </section>
        </div>
      )}
      {started && !ready && !fatal && (
        <div className="loading">{t("loading")}</div>
      )}
      {fatal && (
        <div className="veil">
          <section className="panel">
            <h2>{t("error")}</h2>
            {button("export", exportSave)}
            {button("retry", () => location.reload())}
          </section>
        </div>
      )}
      {notice && (
        <output className="toast" role="status">
          {notice}
        </output>
      )}
      <div className="rotate">{t("landscape")}</div>
    </main>
  );
}
class Boundary extends React.Component<
  { children: React.ReactNode },
  { error: boolean }
> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? (
      <div className="loading">
        Terjadi kesalahan / An error occurred.{" "}
        <button onClick={() => location.reload()}>Muat ulang / Reload</button>
      </div>
    ) : (
      this.props.children
    );
  }
}
createRoot(document.getElementById("root")!).render(
  <Boundary>
    <App />
  </Boundary>,
);
