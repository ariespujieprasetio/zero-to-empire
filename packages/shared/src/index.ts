import { z } from "zod";
import { careersSchema } from "./careers.js";
import { businessesSchema, validateBusiness } from "./business.js";
import { progressionSchema } from "./progression.js";
export * from "./progression.js";
export * from "./business.js";
export { type Profession } from "./careers.js";
export * from "./district.js";

export const BALANCE = {
  food: 18000,
  rent: 150000,
  wage: 65000,
  daySeconds: 3600,
} as const;
const amount = z.number().int().min(0).max(1_000_000_000);
const need = z.number().min(0).max(100);
export const stateSchema = z.object({
  schemaVersion: z.literal(1),
  name: z.string().min(1).max(24),
  appearance: z.enum(["teal", "amber"]),
  background: z.enum(["local", "traveler"]),
  avatar: z
    .object({ skin: z.enum(["warm", "deep"]), hair: z.enum(["short", "long"]) })
    .optional(),
  careers: careersSchema.optional(),
  businesses: businessesSchema.optional(),
  progression: progressionSchema.optional(),
  district: z
    .object({
      training: z.object({
        finance: z.number().int().min(0).max(10000),
        technical: z.number().int().min(0).max(10000),
      }),
      visits: z.record(
        z.string().max(40),
        z.number().int().min(0).max(1000000),
      ),
      bonds: z.record(
        z.string().regex(/^resident-([0-9]|[12][0-9])$/),
        z.number().int().min(0).max(100),
      ),
    })
    .optional(),
  seconds: z.number().min(0).max(1e9),
  balance: amount,
  ledger: z
    .array(
      z.object({
        id: z.string(),
        amount: z.number().int().min(-1e9).max(1e9),
        reason: z.string(),
        at: z.number(),
      }),
    )
    .max(10000),
  hunger: need,
  energy: need,
  health: need,
  happiness: need,
  reputation: need,
  food: z.number().int().min(0).max(99),
  rentedUntil: z.number().min(0),
  job: z.enum(["none", "accepted", "carrying", "delivered"]),
  jobPaused: z.boolean(),
  deliveries: z.number().int().min(0),
  xp: z.number().int().min(0),
  position: z.object({
    x: z.number().min(-28).max(160),
    z: z.number().min(-28).max(28),
  }),
  tutorial: z.boolean(),
  settings: z.object({
    language: z.enum(["id", "en"]),
    quality: z.enum(["low", "medium", "high"]),
    sensitivity: z.number().min(0.2).max(3),
    invert: z.boolean(),
    reducedMotion: z.boolean(),
    cameraFollow: z.boolean().optional(),
    forward: z.string().length(1),
  }),
});
export type GameState = z.infer<typeof stateSchema>;
export const CLOUD_SYNC_INTERVAL_MS = 60_000;
export interface CloudSnapshot {
  revision: number;
  state: GameState;
  updatedAt: string;
}
export interface CommitRequest {
  expectedRevision: number;
  operationId: string;
  state: GameState;
}
export type CommitResult =
  | { status: "saved"; revision: number }
  | { status: "conflict"; revision: number };
export interface CloudSavePort {
  read(): Promise<CloudSnapshot | null>;
  commit(request: CommitRequest): Promise<CommitResult>;
}
export interface SyncMeta {
  userId: string;
  baseRevision: number;
  lastSynced?: string;
  pending?: CommitRequest;
}
const revisionSchema = z
  .number()
  .int()
  .min(0)
  .max(Number.MAX_SAFE_INTEGER - 1);
const syncMetaSchema = z.object({
  userId: z.string().min(1),
  baseRevision: revisionSchema,
  lastSynced: z.string().max(2_000_000).optional(),
  pending: z
    .object({
      expectedRevision: revisionSchema,
      operationId: z.uuid(),
      state: stateSchema,
    })
    .optional(),
});
export function validateSyncMeta(raw: unknown): SyncMeta {
  const meta = syncMetaSchema.parse(raw);
  if (meta.pending) {
    if (meta.pending.expectedRevision !== meta.baseRevision)
      throw new Error("Invalid pending revision");
    meta.pending.state = validateSave(meta.pending.state);
  }
  return meta;
}
export function validateSave(raw: unknown): GameState {
  const s = stateSchema.parse(raw);
  const p = s.progression;
  const region = p?.region ?? "town";
  const bounds =
    region === "town"
      ? [-28, 28, 28]
      : region === "harbor"
        ? [43, 97, 27]
        : [134, 146, 6];
  if (
    s.position.x < bounds[0] ||
    s.position.x > bounds[1] ||
    Math.abs(s.position.z) > bounds[2]
  )
    throw new Error("Position outside district");
  if (p) {
    if (
      (p.region === "home") !== (p.interior !== null) ||
      (p.interior && !p.homes[p.interior])
    )
      throw new Error("Invalid home access");
    if (p.region === "harbor" && !p.visitedHarbor)
      throw new Error("Invalid district unlock");
    if (p.driving) {
      const v = p.vehicles[p.driving];
      if (
        !v ||
        v.region !== p.region ||
        Math.hypot(v.x - s.position.x, v.z - s.position.z) > 0.01 ||
        s.careers?.active ||
        Object.values(s.businesses ?? {}).some((b) => b.active)
      )
        throw new Error("Invalid driving state");
    }
    for (const v of Object.values(p.vehicles))
      if (v.region === "town" ? Math.abs(v.x) > 28 : v.x < 43 || v.x > 97)
        throw new Error("Invalid parked vehicle");
    if (
      p.partner &&
      (p.partner.married !== p.partner.marriedDay >= 0 ||
        p.partner.since > Math.floor(s.seconds / 3600))
    )
      throw new Error("Invalid relationship");
  }
  // Earlier saves could assign Q/F to forward; these now have dedicated actions.
  if (["q", "e", "f"].includes(s.settings.forward.toLowerCase()))
    s.settings.forward = "w";
  const transfers = new Set<string>();
  let activeBusinesses = 0;
  for (const b of Object.values(s.businesses ?? {})) {
    validateBusiness(b);
    if (b.active) activeBusinesses++;
    for (const j of b.journal) {
      const equity = j.lines
        .filter((l) => l.account === "equity")
        .reduce((v, l) => v + l.amount, 0);
      if (equity !== 0 || j.walletId) {
        const wallet = s.ledger.find((l) => l.id === j.walletId);
        if (
          !wallet ||
          transfers.has(wallet.id) ||
          wallet.amount !== equity ||
          wallet.reason !== (equity < 0 ? "business:fund" : "business:withdraw")
        )
          throw new Error("Invalid business transfer");
        transfers.add(wallet.id);
      }
    }
  }
  if (
    s.ledger.some(
      (l) =>
        ["business:fund", "business:withdraw"].includes(l.reason) &&
        !transfers.has(l.id),
    )
  )
    throw new Error("Unmatched business transfer");
  if (
    activeBusinesses > 1 ||
    (activeBusinesses &&
      (s.careers?.active || ["accepted", "carrying"].includes(s.job)))
  )
    throw new Error("Conflicting work");
  if (s.careers?.active) {
    const { active, employed, serial } = s.careers;
    if (
      active.profession !== employed ||
      active.id !== serial ||
      active.mistakes > active.step ||
      s.ledger.some((t) => t.id === `career-${active.id}`)
    )
      throw new Error("Invalid active shift");
  }
  if (
    new Set(s.ledger.map((t) => t.id)).size !== s.ledger.length ||
    s.ledger.reduce((a, t) => a + t.amount, 0) !== s.balance
  )
    throw new Error("Invalid ledger");
  let savings = 0;
  for (const entry of s.ledger) {
    if (entry.reason === "deposit" || entry.reason === "withdraw") {
      if (
        (entry.reason === "deposit" && entry.amount >= 0) ||
        (entry.reason === "withdraw" && entry.amount <= 0)
      )
        throw new Error("Invalid transfer");
      savings -= entry.amount;
      if (!Number.isSafeInteger(savings) || savings < 0 || savings > 1e9)
        throw new Error("Invalid savings");
    }
  }
  return s;
}
