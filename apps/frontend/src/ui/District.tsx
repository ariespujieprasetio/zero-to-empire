import { useState } from "react";
import {
  DISTRICT,
  weatherAt,
  gathering,
  RESIDENTS,
  districtState,
  cityEvent,
  visitDistrict,
  greetResident,
  residentDialogue,
  joinEvent,
  type GameState,
  type Venue,
} from "@zte/game-core";
const copy = {
  id: {
    clear: "Cerah",
    overcast: "Berawan",
    rain: "Hujan",
    district: "Kehidupan warga",
    done: "Layanan selesai.",
    failed:
      "Belum tersedia: cek jam buka, saldo, kebutuhan, shift aktif, atau batas sekali per hari.",
    event: "Acara warga 14:00–16:00",
    join: "Ikuti kegiatan · 1 jam virtual",
    meet: "Pertemuan warga 18:00–21:00",
    listen: "Dengarkan cerita",
    rush: "Potong pembicaraan",
    bond: "Kedekatan",
    finance: "Manajemen keuangan",
    technical: "Teknik",
    hint: "Akses jalur samping melalui ujung jalan utara/selatan (z ±26). Halte adalah perjalanan terjadwal, bukan kendaraan yang dikendarai.",
    clinic: "Perawatan +40 sehat · Rp25.000 · 30 menit",
    library: "Belajar keuangan · Rp5.000 · 1 jam · sekali/hari",
    workshop: "Latihan teknik · Rp12.000 · 1 jam · sekali/hari",
    gym: "Latihan +8 sehat/+5 bahagia · energi 10 · 30 menit · sekali/hari",
    community: "Bantu warga +2 reputasi/+5 bahagia · 30 menit · sekali/hari",
    market: "Beli 3 bekal · Rp45.000 · 5 menit",
    shelter:
      "Makan dan istirahat gratis +20 energi/+15 kenyang · 1 jam · sekali/hari",
    busSouth: "Naik ke Halte Utara · Rp5.000 · 20 menit",
    busNorth: "Naik ke Halte Selatan · Rp5.000 · 20 menit",
    roster:
      "30 warga terjadwal; yang dirender dibatasi menurut jarak dan kualitas.",
    story:
      "Aku sedang menyesuaikan rutinitas kerja. Terima kasih mau mendengarkan.",
  },
  en: {
    clear: "Clear",
    overcast: "Overcast",
    rain: "Rain",
    district: "Neighbourhood life",
    done: "Service completed.",
    failed:
      "Unavailable: check hours, funds, needs, active shift or daily limit.",
    event: "Community event 14:00–16:00",
    join: "Join activity · 1 virtual hour",
    meet: "Neighbour gathering 18:00–21:00",
    listen: "Listen to their story",
    rush: "Interrupt",
    bond: "Friendship",
    finance: "Financial management",
    technical: "Technical",
    hint: "Reach outer lanes through the north/south road ends (z ±26). Stops provide scheduled travel, not drivable vehicles.",
    clinic: "Treatment +40 health · Rp25,000 · 30 minutes",
    library: "Study finance · Rp5,000 · 1 hour · once/day",
    workshop: "Technical practice · Rp12,000 · 1 hour · once/day",
    gym: "Exercise +8 health/+5 happiness · 10 energy · 30 minutes · once/day",
    community:
      "Help neighbours +2 reputation/+5 happiness · 30 minutes · once/day",
    market: "Buy 3 meals · Rp45,000 · 5 minutes",
    shelter: "Free meal and rest +20 energy/+15 hunger · 1 hour · once/day",
    busSouth: "Ride to North Stop · Rp5,000 · 20 minutes",
    busNorth: "Ride to South Stop · Rp5,000 · 20 minutes",
    roster:
      "30 scheduled residents; rendering is limited by distance and quality.",
    story: "I am adjusting to my work routine. Thanks for listening.",
  },
};
type Service =
  | "clinic"
  | "library"
  | "workshop"
  | "gym"
  | "community"
  | "market"
  | "shelter"
  | "busSouth"
  | "busNorth";
export function DistrictStatus({ state }: { state: GameState }) {
  return (
    <small className="weather-status">
      {copy[state.settings.language][weatherAt(state.seconds)]}
    </small>
  );
}
export function DistrictPanel({
  state,
  venue,
  changed,
}: {
  state: GameState;
  venue?: Venue;
  changed: () => void;
}) {
  const [notice, setNotice] = useState("");
  const t = copy[state.settings.language],
    d = districtState(state),
    event = cityEvent(state.seconds);
  const run = (op: () => boolean) => {
    if (op()) {
      setNotice(t.done);
      changed();
    } else setNotice(t.failed);
  };
  return (
    <section className="district-panel">
      <h3>
        {t.district} · {t[weatherAt(state.seconds)]}
      </h3>
      {venue && venue in t && (
        <button onClick={() => run(() => visitDistrict(state, venue))}>
          {t[venue as Service]}
        </button>
      )}
      {(!venue || event.venue === venue) && (
        <p>
          {t.event} · {DISTRICT[event.venue][state.settings.language]}
        </p>
      )}
      {venue === event.venue && (
        <button
          disabled={!event.active}
          onClick={() => run(() => joinEvent(state))}
        >
          {t.join}
        </button>
      )}
      {venue === "community" && (
        <>
          <h4>{t.meet}</h4>
          {gathering(state.seconds).map((n) => {
            const dialogue = residentDialogue(state, n.id)!;
            const talk = (topic: "listen" | "rush" | "encourage" | "work") => {
              if (greetResident(state, n.id, topic)) {
                setNotice(`${n.name}: ${dialogue.replies[topic]}`);
                changed();
              } else setNotice(t.failed);
            };
            return (
              <article className="career-card" key={n.id}>
                <strong>
                  {n.name} · {t.bond}: {d.bonds[n.id] ?? 0}/100
                </strong>
                <p>{dialogue.prompt}</p>
                <button onClick={() => talk("listen")}>
                  {t.listen} · {n.name}
                </button>
                <button onClick={() => talk("rush")}>
                  {t.rush} · {n.name}
                </button>
                <button onClick={() => talk("encourage")}>
                  {state.settings.language === "id"
                    ? "Beri semangat"
                    : "Encourage"}{" "}
                  · {n.name}
                </button>
                <button
                  disabled={!dialogue.workUnlocked}
                  onClick={() => talk("work")}
                >
                  {state.settings.language === "id"
                    ? "Minta saran kerja · kedekatan 10"
                    : "Ask for career advice · friendship 10"}{" "}
                  · {n.name}
                </button>
              </article>
            );
          })}
        </>
      )}
      {!venue && (
        <>
          <p>{t.roster}</p>
          <p>
            {t.finance}: {d.training.finance} XP · {t.technical}:{" "}
            {d.training.technical} XP
          </p>
          <ul>
            {Object.entries(d.bonds).map(([id, bond]) => (
              <li key={id}>
                {RESIDENTS.find((n) => n.id === id)?.name}: {bond}/100
              </li>
            ))}
          </ul>
          <p>{t.hint}</p>
        </>
      )}
      {notice && (
        <p role="status" className="district-notice">
          {notice}
        </p>
      )}
    </section>
  );
}
