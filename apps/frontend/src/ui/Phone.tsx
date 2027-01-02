import { useState } from "react";
import {
  bankBalance,
  transfer,
  calendar,
  hours,
  isOpen,
  type GameState,
  type Action,
  type Venue,
} from "@zte/game-core";
import { words, type Word } from "./i18n";
import { SkillProfile } from "./Skills";
import { places } from "../game/world";
import { Careers } from "./Careers";
import { DistrictPanel } from "./District";
import { Businesses } from "./Businesses";
import { ProgressionPanel } from "./Progression";
import { progression } from "@zte/game-core";
export function Phone({
  state,
  act,
  changed,
  settings,
}: {
  state: GameState;
  act: (action: Action) => void;
  changed: () => void;
  settings: () => void;
}) {
  const [app, setApp] = useState("home");
  const [amount, setAmount] = useState("50000");
  const [error, setError] = useState(false);
  const t = (k: Word) => words[state.settings.language][k];
  const money = (n: number) =>
    new Intl.NumberFormat(
      state.settings.language === "id" ? "id-ID" : "en-US",
      { style: "currency", currency: "IDR", maximumFractionDigits: 0 },
    ).format(n);
  const date = calendar(state.seconds);
  return (
    <>
      <small>NUSA OS / {date.time}</small>
      <h2>{state.name}</h2>
      <nav className="app-grid" aria-label="NUSA OS">
        {(
          [
            "bank",
            "jobBoard",
            "map",
            "inventory",
            "profile",
            "schedule",
          ] as const
        ).map((id) => (
          <button key={id} aria-pressed={app === id} onClick={() => setApp(id)}>
            {t(id)}
          </button>
        ))}
        <button onClick={settings}>{t("settings")}</button>
        <button onClick={() => setApp("business")}>
          {state.settings.language === "id" ? "Usaha" : "Businesses"}
        </button>
      </nav>
      <button onClick={() => setApp("life")}>
        {state.settings.language === "id"
          ? "Kehidupan & perjalanan"
          : "Life & travel"}
      </button>
      {app === "life" && <ProgressionPanel state={state} changed={changed} />}
      {app === "business" && <Businesses state={state} changed={changed} />}
      {app === "home" && (
        <>
          <p>{t("phoneHelp")}</p>
          <h3>
            {t("inventory")}: {state.food}
          </h3>
          {state.food > 0 && (
            <button onClick={() => act("eat")}>{t("eat")}</button>
          )}
          {["accepted", "carrying"].includes(state.job) && (
            <button onClick={() => act("pauseJob")}>{t("pauseJob")}</button>
          )}
        </>
      )}
      {app === "bank" && (
        <>
          <h3>{t("bank")}</h3>
          <p>
            {t("balance")}: <b>{money(state.balance)}</b>
          </p>
          <p>
            {t("savings")}:{" "}
            <b data-testid="savings">{money(bankBalance(state))}</b>
          </p>
          <label>
            {t("transferAmount")}
            <input
              aria-label={t("transferAmount")}
              type="number"
              min="1"
              step="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </label>
          {(["deposit", "withdraw"] as const).map((direction) => (
            <button
              key={direction}
              onClick={() => {
                const ok = transfer(
                  state,
                  direction,
                  Number(amount),
                  crypto.randomUUID(),
                );
                setError(!ok);
                if (ok) changed();
              }}
            >
              {t(direction)}
            </button>
          ))}
          {error && <p role="status">{t("failed")}</p>}
          <ul className="ledger">
            {state.ledger
              .slice(-30)
              .reverse()
              .map((l) => (
                <li key={l.id}>
                  <span>
                    {calendar(l.at).time} ·{" "}
                    {words[state.settings.language][
                      l.reason === "rent"
                        ? "rentReason"
                        : l.reason === "food"
                          ? "foodReason"
                          : (l.reason as Word)
                    ] ?? l.reason}
                  </span>
                  <b>{money(l.amount)}</b>
                </li>
              ))}
          </ul>
        </>
      )}
      {app === "jobBoard" && (
        <>
          <Careers state={state} changed={changed} />
          <h3>{t("job")}</h3>
          <p>{t("dialog")}</p>
          <p>
            {t("coffee")}: 06:00–22:00 · {t("warehouse")}: 24h
          </p>
          <p>
            {t("jobStatus")}: {state.job} · {t("completedJobs")}:{" "}
            {state.deliveries}
          </p>
          {["accepted", "carrying"].includes(state.job) && (
            <button onClick={() => act("pauseJob")}>{t("pauseJob")}</button>
          )}
          <ul className="ledger">
            {state.ledger
              .filter((l) => l.reason === "wage")
              .slice(-10)
              .map((l) => (
                <li key={l.id}>
                  {t("day")} {calendar(l.at).day} · {t("success")}
                  <b>{money(l.amount)}</b>
                </li>
              ))}
          </ul>
        </>
      )}
      {app === "inventory" && (
        <>
          <h3>
            {t("inventory")}: {state.food}
          </h3>
          {state.food > 0 && (
            <button onClick={() => act("eat")}>{t("eat")}</button>
          )}
          <p>
            {t("parcel")}: {state.job === "carrying" ? 1 : 0}
          </p>
        </>
      )}
      {app === "profile" && (
        <>
          <h3>{t("profile")}</h3>
          <p>{t(state.background)} · 21+</p>
          <SkillProfile state={state} />
          {(
            ["health", "energy", "hunger", "happiness", "reputation"] as const
          ).map((n) => (
            <label key={n}>
              {t(n)}
              <meter min="0" max="100" value={state[n]} />
              {Math.round(state[n])}
            </label>
          ))}
        </>
      )}
      {app === "schedule" && (
        <>
          <DistrictPanel state={state} changed={changed} />
          <h3>{t("schedule")}</h3>
          <p>
            {t("day")} {date.day} · {date.date}/{date.month} · {date.time}
          </p>
          <p>
            {t("rentActive")} {Math.ceil(state.rentedUntil / 3600)}
          </p>
          <ul>
            {Object.keys(hours).map((id) => (
              <li key={id}>
                {t(id as Venue)}: {hours[id as Venue].join(":00–")}:00 ·{" "}
                {t(
                  isOpen(id as Venue, state.seconds) ? "openNow" : "closedNow",
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      {app === "map" && progression(state).region !== "town" && (
        <>
          <h3>
            {progression(state).region === "harbor"
              ? "Teluk Ranting"
              : state.settings.language === "id"
                ? "Interior rumah"
                : "Home interior"}
          </h3>
          <p>
            {state.settings.language === "id" ? "Posisi" : "Position"}:{" "}
            {state.position.x.toFixed(1)}, {state.position.z.toFixed(1)}
          </p>
          <p>
            {progression(state).region === "harbor"
              ? "Feri / Ferry (70, -10) · Apartemen / Apartment (76, -3) · Promenade (76, 12)"
              : "F · Kehidupan / Life → Keluar rumah / Exit home"}
          </p>
        </>
      )}
      {app === "map" && progression(state).region === "town" && (
        <>
          <h3>{t("map")}</h3>
          <svg
            viewBox="0 0 320 320"
            className="city-map"
            role="img"
            aria-label={t("map")}
          >
            <rect width="320" height="320" fill="#234f45" />
            <path d="M160 0V320" stroke="#79938a" strokeWidth="35" />
            {Object.entries(places).map(([id, p]) => (
              <g key={id}>
                <circle
                  cx={160 + p.x * 5}
                  cy={160 - p.z * 5}
                  r="6"
                  fill={p.color}
                />
                {Math.abs(p.x) < 20 && (
                  <text
                    x={p.x < 0 ? 6 : 190}
                    y={160 - p.z * 5 - 10}
                    fill="#fff"
                    fontSize="11"
                  >
                    {t(id as Venue)}
                  </text>
                )}
              </g>
            ))}
            <circle
              cx={160 + state.position.x * 5}
              cy={160 - state.position.z * 5}
              r="5"
              fill="#fff"
              stroke="#eab96a"
              strokeWidth="3"
            />
          </svg>
          <p>{t("mapHelp")}</p>
          <ul>
            {Object.entries(places)
              .filter(([, p]) => Math.abs(p.x) > 20)
              .map(([id, p]) => (
                <li key={id}>
                  {t(id as Venue)} · x {p.x}, z {p.z}
                </li>
              ))}
          </ul>
        </>
      )}
    </>
  );
}
