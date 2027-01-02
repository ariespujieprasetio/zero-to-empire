import { alongRoute } from "./navigation.js";
import { DISTRICT, type GameState, type Venue } from "@zte/shared";
import { advance, transact } from "./index.js";
export { DISTRICT, districtNames, type Venue } from "@zte/shared";
export const RESIDENTS = [
  "Aruna",
  "Bima",
  "Citra",
  "Damar",
  "Elang",
  "Farah",
  "Gilang",
  "Hana",
  "Intan",
  "Jati",
  "Kirana",
  "Lintang",
  "Maya",
  "Nala",
  "Oka",
  "Prita",
  "Raka",
  "Sari",
  "Tama",
  "Utari",
  "Vina",
  "Wira",
  "Yasmin",
  "Zaki",
  "Ayu",
  "Bagas",
  "Dewi",
  "Fajar",
  "Ratna",
  "Surya",
].map((name, index) => ({
  id: `resident-${index}`,
  name,
  age: 24 + (index % 20),
  shift: index % 3,
  personality: ["careful", "curious", "friendly"][index % 3],
}));
export function weatherAt(seconds: number): "clear" | "overcast" | "rain" {
  const block = Math.floor(seconds / 450);
  return (["clear", "overcast", "rain", "clear"] as const)[
    (block * 7 + Math.floor(block / 8) * 3) % 4
  ];
}
export function gathering(seconds: number) {
  const hour = (seconds % 3600) / 150,
    day = Math.floor(seconds / 3600);
  return hour >= 18 && hour < 21
    ? RESIDENTS.filter((_, i) => Math.floor(i / 3) === day % 10)
    : [];
}
export function residentAt(seconds: number, index: number) {
  const npc = RESIDENTS[index],
    hour = (seconds % 3600) / 150;
  const start = 7 + npc.shift,
    end = start + 7;
  const home = {
    x: index % 2 ? 19.5 : -19.5,
    z: -20 + Math.floor(index / 2) * 2.8,
  };
  const work = { x: index % 2 ? 2.6 : -2.6, z: [-21, -3, 10, 17][index % 4] };
  const leisure = { x: home.x, z: -home.z };
  const meeting = Math.floor(index / 3) === Math.floor(seconds / 3600) % 10;
  const evening = meeting ? { x: -19.5, z: ((index % 3) - 1) * 1.8 } : leisure;
  let activity: "home" | "work" | "walk" | "social" = "home";
  let point = { ...home, facing: 0 };
  if (hour >= 5 && hour < start) {
    activity = "walk";
    point = alongRoute(home, work, (hour - 5) / (start - 5));
  } else if (hour >= start && hour < end) {
    activity = "work";
    point = { ...work, facing: 0 };
  } else if (hour >= end && hour < 17) {
    activity = "walk";
    point = alongRoute(work, leisure, (hour - end) / (17 - end));
  } else if (hour >= 17 && hour < 18) {
    activity = "walk";
    point = alongRoute(leisure, evening, hour - 17);
  } else if (hour >= 18 && hour < 21) {
    activity = "social";
    point = { ...evening, facing: Math.PI / 2 };
  } else if (hour >= 21 && hour < 22) {
    activity = "walk";
    point = alongRoute(evening, home, hour - 21);
  }
  return {
    id: npc.id,
    activity,
    active: activity === "walk" || activity === "social",
    ...point,
  };
}
export function visibleResidents(
  seconds: number,
  position: { x: number; z: number },
  quality: GameState["settings"]["quality"],
) {
  const cap = quality === "low" ? 6 : quality === "medium" ? 10 : 14;
  return RESIDENTS.map((_, i) => ({ ...residentAt(seconds, i), index: i }))
    .filter(
      (n) => n.active && Math.hypot(n.x - position.x, n.z - position.z) < 28,
    )
    .sort(
      (a, b) =>
        Math.hypot(a.x - position.x, a.z - position.z) -
          Math.hypot(b.x - position.x, b.z - position.z) || a.index - b.index,
    )
    .slice(0, cap);
}
export function districtState(
  s: GameState,
): NonNullable<GameState["district"]> {
  return (
    s.district ?? {
      training: { finance: 0, technical: 0 },
      visits: {},
      bonds: {},
    }
  );
}
function available(s: GameState, venue: Venue) {
  const d = DISTRICT[venue],
    h = (s.seconds % 3600) / 150;
  return (
    !s.careers?.active &&
    !s.progression?.driving &&
    Math.hypot(s.position.x - d.x, s.position.z - d.z) <= 2.8 &&
    h >= d.hours[0] &&
    h < d.hours[1]
  );
}
export function cityEvent(seconds: number) {
  const day = Math.floor(seconds / 3600),
    h = (seconds % 3600) / 150;
  return {
    venue: (day % 2 ? "library" : "community") as Venue,
    active: h >= 14 && h < 16,
    kind: day % 2 ? "reading" : "volunteer",
  };
}
export function visitDistrict(s: GameState, venue: Venue) {
  if (!available(s, venue)) return false;
  const d = districtState(s),
    day = Math.floor(s.seconds / 3600),
    key = `visit-${venue}`;
  if (
    ["library", "workshop", "shelter", "gym", "community"].includes(venue) &&
    d.visits[key] === day
  )
    return false;
  let price = 0;
  if (venue === "clinic") {
    if (s.health >= 100) return false;
    price = 25000;
  } else if (venue === "market") {
    if (s.food > 96) return false;
    price = 45000;
  } else if (venue === "library" || venue === "workshop") {
    if (s.energy < 15) return false;
    price = venue === "library" ? 5000 : 12000;
  } else if (venue === "gym") {
    if (s.energy < 20 || s.hunger < 15) return false;
  } else if (venue === "busNorth" || venue === "busSouth") price = 5000;
  else if (venue !== "shelter" && venue !== "community") return false;
  if (
    price &&
    !transact(s, `service-${s.ledger.length}`, -price, `service:${venue}`)
  )
    return false;
  d.visits[key] = day;
  switch (venue) {
    case "clinic":
      advance(s, 75);
      s.health = Math.min(100, s.health + 40);
      break;
    case "market":
      s.food += 3;
      advance(s, 12.5);
      break;
    case "library":
    case "workshop": {
      const skill = venue === "library" ? "finance" : "technical";
      d.training[skill] = Math.min(
        10000,
        d.training[skill] + (d.training[skill] < 50 ? 10 : 3),
      );
      advance(s, 150);
      s.energy = Math.max(0, s.energy - 5);
      break;
    }
    case "gym":
      advance(s, 75);
      s.energy = Math.max(0, s.energy - 10);
      s.health = Math.min(100, s.health + 8);
      s.happiness = Math.min(100, s.happiness + 5);
      break;
    case "shelter":
      advance(s, 150);
      s.energy = Math.min(100, s.energy + 20);
      s.hunger = Math.min(100, s.hunger + 15);
      break;
    case "community":
      advance(s, 75);
      s.reputation = Math.min(100, s.reputation + 2);
      s.happiness = Math.min(100, s.happiness + 5);
      break;
    case "busSouth":
    case "busNorth":
      advance(s, 50);
      s.position = { x: 19.5, z: venue === "busSouth" ? 20 : 5 };
      break;
  }
  s.district = d;
  return true;
}
export function joinEvent(s: GameState) {
  const event = cityEvent(s.seconds),
    day = Math.floor(s.seconds / 3600),
    d = districtState(s);
  if (!event.active || !available(s, event.venue) || d.visits.event === day)
    return false;
  d.visits.event = day;
  advance(s, 150);
  s.happiness = Math.min(100, s.happiness + 10);
  s.reputation = Math.min(100, s.reputation + 3);
  s.district = d;
  return true;
}
export function greetResident(
  s: GameState,
  id: string,
  topic: "listen" | "rush" | "encourage" | "work",
) {
  const d = districtState(s),
    day = Math.floor(s.seconds / 3600);
  if (
    !available(s, "community") ||
    !gathering(s.seconds).some((n) => n.id === id) ||
    (topic === "work" && (d.bonds[id] ?? 0) < 10) ||
    d.visits[id] === day
  )
    return false;
  d.visits[id] = day;
  d.bonds[id] = Math.min(
    100,
    Math.max(
      0,
      (d.bonds[id] ?? 0) +
        (topic === "listen"
          ? 5
          : topic === "rush"
            ? -2
            : topic === "work"
              ? 2
              : RESIDENTS.find((n) => n.id === id)?.personality === "friendly"
                ? 7
                : 3),
    ),
  );
  advance(s, 12.5);
  s.district = d;
  return true;
}

export function residentDialogue(s: GameState, id: string) {
  const npc = RESIDENTS.find((n) => n.id === id);
  if (!npc) return null;
  const bond = districtState(s).bonds[id] ?? 0,
    en = s.settings.language === "en";
  const introduction = en
    ? bond >= 20
      ? "Good to see you again, my friend."
      : bond >= 10
        ? "I remember our earlier conversations."
        : "We are still getting to know each other."
    : bond >= 20
      ? "Senang bertemu lagi, kawanku."
      : bond >= 10
        ? "Aku ingat obrolan kita sebelumnya."
        : "Kita masih saling mengenal.";
  const story = en
    ? npc.personality === "careful"
      ? "I double-check my work before handing it over."
      : npc.personality === "curious"
        ? "I want to learn a new skill after work."
        : "Sharing stories with neighbours makes my day."
    : npc.personality === "careful"
      ? "Aku memeriksa pekerjaan dua kali sebelum menyerahkannya."
      : npc.personality === "curious"
        ? "Aku ingin belajar keterampilan baru sepulang kerja."
        : "Berbagi cerita dengan tetangga membuat hariku lebih menyenangkan.";
  const weather =
    weatherAt(s.seconds) === "rain"
      ? en
        ? "We should shelter from the rain."
        : "Kita sebaiknya berteduh dari hujan."
      : "";
  return {
    prompt: `${introduction} ${story} ${weather}`.trim(),
    workUnlocked: bond >= 10,
    replies: en
      ? {
          listen: "Thank you for listening. Let us talk again another day.",
          rush: "I was not finished. We can talk when you have time.",
          encourage:
            npc.personality === "friendly"
              ? "Your encouragement means a lot to me!"
              : "Thanks. I will take it one step at a time.",
          work: s.careers?.employed
            ? "Keep your shifts accurate. The library teaches finance and the workshop teaches technical skills; check your specialist requirements."
            : "Kedai Sela offers courier work without an entry fee. Visit workplaces to interview; the shelter can help when money is tight.",
        }
      : {
          listen:
            "Terima kasih sudah mendengarkan. Besok kita bisa berbincang lagi.",
          rush: "Aku belum selesai bercerita. Kita bicara saat kamu punya waktu saja.",
          encourage:
            npc.personality === "friendly"
              ? "Dukunganmu berarti banyak bagiku!"
              : "Terima kasih. Aku akan menjalaninya selangkah demi selangkah.",
          work: s.careers?.employed
            ? "Jaga ketelitian shift. Perpustakaan mengajarkan keuangan dan bengkel mengajarkan teknik; periksa syarat spesialismu."
            : "Kedai Sela menawarkan kurir tanpa biaya masuk. Datangi tempat kerja untuk wawancara; rumah singgah membantu saat uang menipis.",
        },
  };
}
