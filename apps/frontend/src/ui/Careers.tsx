import { useState } from "react";
import {
  CAREERS,
  INTERVIEWS,
  careerState,
  careerRank,
  shiftTask,
  interview,
  beginShift,
  answerTask,
  finishShift,
  abandonShift,
  resign,
  type GameState,
  type Profession,
} from "@zte/game-core";
import { careerText, type CareerWord } from "./careerText";
import { words } from "./i18n";
import { SpecialistRequirements } from "./Skills";

export function Careers({
  state,
  venue,
  changed,
}: {
  state: GameState;
  venue?: string;
  changed: () => void;
}) {
  const [notice, setNotice] = useState("");
  const [answer, setAnswer] = useState("");
  const t = (key: string) =>
    careerText[state.settings.language][key as CareerWord] ?? key;
  const money = (n: number) =>
    new Intl.NumberFormat(
      state.settings.language === "id" ? "id-ID" : "en-US",
      { style: "currency", currency: "IDR", maximumFractionDigits: 0 },
    ).format(n);
  const c = careerState(state),
    task = shiftTask(state);
  const run = (op: () => boolean) => {
    const ok = op();
    setNotice(t(ok ? "accepted" : "rejected"));
    if (ok) {
      setAnswer("");
      changed();
    }
  };
  return (
    <section className="careers" aria-label={t("careers")}>
      <h3>{t("careers")}</h3>
      {!venue && <p>{t("board")}</p>}
      {c.employed && (
        <p>
          {t("employed")}: <b>{t(c.employed)}</b>
        </p>
      )}
      {c.active && !venue && <p>{t("resume")}</p>}
      {(Object.keys(CAREERS) as Profession[])
        .filter((job) => !venue || CAREERS[job].venue === venue)
        .map((job) => {
          const d = CAREERS[job],
            scenario = INTERVIEWS[state.settings.language][job],
            p = c.progress[job],
            a = c.active?.profession === job ? { ...c.active } : null;
          return (
            <article className="career-card" key={job}>
              <h4>
                {t(job)} · {words[state.settings.language][d.venue]}
              </h4>
              <p>
                {t("hours")}: {d.opens}:00–{d.closes}:00 · {t("wage")}:{" "}
                {money(d.wage)} {t("perShift")}
              </p>
              <p>
                {t("rank")}: {careerRank(state, job)} · {t("mastery")}:{" "}
                {p.mastery} · {t("shifts")}: {p.shifts} · {t("strikes")}:{" "}
                {p.strikes}/2
              </p>
              <SpecialistRequirements state={state} job={job} />
              {venue && (
                <>
                  {!c.employed && (
                    <>
                      <h4>{t("interview")}</h4>
                      <p>{scenario.question}</p>
                      {["careful", "careless"].map((option) => (
                        <button
                          key={option}
                          data-testid={`interview-${option}`}
                          onClick={() => {
                            run(() => interview(state, job, option));
                            if (option === "careless")
                              setNotice(scenario.feedback);
                          }}
                        >
                          {scenario[option as "careful" | "careless"]}
                        </button>
                      ))}
                    </>
                  )}
                  {c.employed && c.employed !== job && <p>{t("other")}</p>}
                  {c.employed === job && !a && (
                    <>
                      <p>{t("needs")}</p>
                      <button onClick={() => run(() => beginShift(state, job))}>
                        {t("start")}
                      </button>
                      <p>{t("autoHelp")}</p>
                      <button
                        disabled={p.mastery < 6}
                        onClick={() => run(() => beginShift(state, job, true))}
                      >
                        {t("auto")}
                      </button>
                    </>
                  )}
                  {a && (
                    <div className="work-task">
                      <p>
                        {t("step")}: {Math.min(3, a.step + 1)}/3 ·{" "}
                        {t("mistakes")}: {a.mistakes}
                      </p>
                      {!a.automatic && task && (
                        <>
                          <h4>{t(task.kind)}</h4>
                          <p>{t(task.prompt)}</p>
                          {task.kind === "change" ? (
                            <>
                              <p>
                                {t("total")}: {money(task.total!)} ·{" "}
                                {t("tender")}: {money(task.paid!)}
                              </p>
                              <label>
                                {t("answer")}
                                <input
                                  type="number"
                                  min="0"
                                  step="1"
                                  value={answer}
                                  onChange={(e) => setAnswer(e.target.value)}
                                />
                              </label>
                              <button
                                disabled={!answer.trim()}
                                onClick={() =>
                                  run(() =>
                                    answerTask(
                                      state,
                                      a.id,
                                      a.step,
                                      String(Number(answer)),
                                    ),
                                  )
                                }
                              >
                                {t("submit")}
                              </button>
                            </>
                          ) : (
                            <div className="work-options">
                              {task.options.map((option) => (
                                <button
                                  key={option}
                                  onClick={() =>
                                    run(() =>
                                      answerTask(state, a.id, a.step, option),
                                    )
                                  }
                                >
                                  {t(option)}
                                </button>
                              ))}
                            </div>
                          )}
                        </>
                      )}
                      {(a.automatic || a.step === 3) && (
                        <button
                          className="primary"
                          onClick={() => run(() => finishShift(state, a.id))}
                        >
                          {t("finish")}
                        </button>
                      )}
                      <button onClick={() => run(() => abandonShift(state))}>
                        {t("abandon")}
                      </button>
                    </div>
                  )}
                </>
              )}
            </article>
          );
        })}
      {c.employed && !c.active && (
        <button onClick={() => run(() => resign(state))}>{t("resign")}</button>
      )}
      {c.last && (
        <p className="career-result" role="status">
          {t("result")}: {t(c.last.profession)} · {t("correct")}{" "}
          {c.last.correct}/3 · {t("paid")}: {money(c.last.wage)}{" "}
          {c.last.dismissed && t("dismissed")}
        </p>
      )}
      {notice && (
        <p className="career-notice" role="status">
          {notice}
        </p>
      )}
      <p className="muted">{t("training")}</p>
    </section>
  );
}
