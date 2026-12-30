import {
  skills,
  skillLevel,
  SKILL_NAMES,
  SKILL_SOURCES,
  SPECIALIST_SKILLS,
  SPECIALIST_XP,
  specialistQualified,
  type Skill,
  type GameState,
  type Profession,
} from "@zte/game-core";

export function SkillProfile({ state }: { state: GameState }) {
  const lang = state.settings.language;
  return (
    <section aria-label={lang === "id" ? "Delapan skill" : "Eight skills"}>
      {(Object.entries(skills(state)) as [Skill, number][]).map(([key, xp]) => (
        <div key={key}>
          <p>
            <b>{SKILL_NAMES[lang][key]}</b>: {xp} XP · Level {skillLevel(xp)}
          </p>
          <p className="muted">{SKILL_SOURCES[lang][key]}</p>
        </div>
      ))}
      <p className="muted">
        {lang === "id"
          ? "20 XP per level. Mastery dan latihan memberi hasil berkurang setelah berpengalaman. Mengemudi saat ini dilatih lewat kurir berjalan kaki; kendaraan belum dapat dikendarai."
          : "20 XP per level. Mastery and training gains diminish with experience. Driving currently advances through walking courier deliveries; vehicles are not yet drivable."}
      </p>
      <SpecialistRequirements state={state} job="courier" />
    </section>
  );
}

export function SpecialistRequirements({
  state,
  job,
}: {
  state: GameState;
  job: Profession | "courier";
}) {
  const lang = state.settings.language,
    xp = skills(state),
    ready = specialistQualified(state, job);
  return (
    <div className="specialist-requirements">
      <p>
        {lang === "id" ? "Bonus spesialis" : "Specialist bonus"}: +10%{" "}
        {lang === "id"
          ? "upah dasar, mengikuti hasil tugas"
          : "base wage, scaled by task performance"}{" "}
        ·{" "}
        {ready
          ? lang === "id"
            ? "Terbuka"
            : "Unlocked"
          : lang === "id"
            ? "Belum terbuka"
            : "Locked"}
      </p>
      <p>
        {job === "courier"
          ? `${lang === "id" ? "Pengiriman kurir" : "Courier deliveries"}: ${state.deliveries}/6`
          : `Mastery: ${state.careers?.progress[job].mastery ?? 0}/12`}
      </p>
      {SPECIALIST_SKILLS[job].map((key) => (
        <p key={key}>
          {SKILL_NAMES[lang][key]}: {xp[key]}/{SPECIALIST_XP} XP
        </p>
      ))}
    </div>
  );
}
