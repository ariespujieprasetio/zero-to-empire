import type { GameState, Profession } from "@zte/shared";

// Derived from persisted, awarded progress. Reading/reloading never grants XP.
// Existing mastery and training already have diminishing returns.
export function skills(s: GameState) {
  const p = s.careers?.progress;
  const barista = p?.barista.mastery ?? 0;
  const warehouse = p?.warehouse.mastery ?? 0;
  const sales = p?.sales.mastery ?? 0;
  const cashier = p?.cashier.mastery ?? 0;
  const finance = s.district?.training.finance ?? 0;
  const technical = s.district?.training.technical ?? 0;
  return {
    leadership: Math.floor((barista + warehouse + sales + cashier) / 2),
    communication:
      (s.background === "local" ? 15 : 0) + s.deliveries * 2 + barista + sales,
    negotiation: sales * 2,
    financialManagement: finance + cashier * 2,
    technical: technical + warehouse * 2 + barista,
    marketing: sales * 2 + barista,
    driving: (s.background === "traveler" ? 15 : 0) + s.xp,
    entrepreneurship: Math.floor(finance / 2) + Math.min(sales, cashier) * 2,
  };
}
export type Skill = keyof ReturnType<typeof skills>;
export const SKILL_NAMES: Record<"id" | "en", Record<Skill, string>> = {
  id: {
    leadership: "Kepemimpinan",
    communication: "Komunikasi",
    negotiation: "Negosiasi",
    financialManagement: "Manajemen keuangan",
    technical: "Teknis",
    marketing: "Pemasaran",
    driving: "Mengemudi",
    entrepreneurship: "Kewirausahaan",
  },
  en: {
    leadership: "Leadership",
    communication: "Communication",
    negotiation: "Negotiation",
    financialManagement: "Financial management",
    technical: "Technical",
    marketing: "Marketing",
    driving: "Driving",
    entrepreneurship: "Entrepreneurship",
  },
};
export const SKILL_SOURCES: Record<"id" | "en", Record<Skill, string>> = {
  id: {
    leadership: "Shift baik di semua profesi",
    communication: "Kurir, barista, sales; bonus warga lokal",
    negotiation: "Shift sales yang baik",
    financialManagement: "Latihan perpustakaan dan shift kasir",
    technical: "Latihan bengkel, gudang dan barista",
    marketing: "Shift sales dan barista",
    driving: "Pengiriman kurir; bonus perantau",
    entrepreneurship: "Latihan keuangan serta pengalaman sales dan kasir",
  },
  en: {
    leadership: "Good shifts across professions",
    communication: "Courier, barista, sales; local background bonus",
    negotiation: "Good sales shifts",
    financialManagement: "Library training and cashier shifts",
    technical: "Workshop training, warehouse and barista shifts",
    marketing: "Sales and barista shifts",
    driving: "Courier deliveries; traveler background bonus",
    entrepreneurship: "Finance training plus both sales and cashier experience",
  },
};
export const SPECIALIST_SKILLS: Record<
  Profession | "courier",
  readonly Skill[]
> = {
  barista: ["communication", "technical"],
  warehouse: ["technical", "leadership"],
  sales: ["negotiation", "marketing"],
  cashier: ["financialManagement", "entrepreneurship"],
  courier: ["driving", "communication"],
};
export const SPECIALIST_XP = 20;
export function skillLevel(xp: number) {
  return Math.floor(xp / SPECIALIST_XP);
}
export function specialistQualified(s: GameState, job: Profession | "courier") {
  const xp = skills(s);
  const experienced =
    job === "courier"
      ? s.deliveries >= 6
      : (s.careers?.progress[job].mastery ?? 0) >= 12;
  return (
    experienced &&
    SPECIALIST_SKILLS[job].every((key) => xp[key] >= SPECIALIST_XP)
  );
}
