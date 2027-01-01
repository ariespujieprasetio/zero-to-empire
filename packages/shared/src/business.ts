import { z } from "zod";
export const businessKind = z.enum(["coffee", "market", "laundry"]);
export type BusinessKind = z.infer<typeof businessKind>;
export const accounts = [
  "cash",
  "inventory",
  "transit",
  "wip",
  "equipment",
  "equity",
  "revenue",
  "cogs",
  "rent",
  "utilities",
  "wages",
  "marketing",
  "loss",
  "license",
] as const;
export type Account = (typeof accounts)[number];
const money = z.number().int().min(0).max(1e9);
const lot = z.object({ qty: z.number().int().min(0).max(10000), value: money });
export const businessSchema = z.object({
  revision: z.number().int().min(0).max(100000),
  price: z.number().int().min(1000).max(50000),
  leaseUntil: z.number().min(0).max(1e9),
  equipment: z.boolean(),
  worker: z.boolean(),
  manager: z.boolean(),
  condition: z.number().int().min(0).max(100),
  satisfaction: z.number().int().min(0).max(100),
  marketingUntil: z.number().min(0).max(1e9),
  lastDay: z.number().int().min(-1).max(1000000),
  completed: z.number().int().min(0).max(100000),
  stock: z.object({ a: lot, b: lot }),
  shipments: z
    .array(
      z.object({
        id: z.number().int().min(1),
        slot: z.enum(["a", "b"]),
        qty: z.number().int().min(1).max(100),
        cost: money,
        readyAt: z.number().min(0).max(1e9),
      }),
    )
    .max(10),
  active: z
    .object({
      id: z.number().int().min(1),
      units: z.number().int().min(1).max(16),
      cost: money,
      price: z.number().int().min(1000).max(50000),
      step: z.number().int().min(0).max(3),
      mistakes: z.number().int().min(0).max(3),
      automatic: z.boolean(),
      readyAt: z.number().min(0).max(1e9),
    })
    .nullable(),
  journal: z
    .array(
      z.object({
        id: z.number().int().min(1),
        at: z.number().min(0).max(1e9),
        reason: z.string().max(50),
        walletId: z.string().optional(),
        lines: z
          .array(
            z.object({
              account: z.enum(accounts),
              amount: z.number().int().min(-1e9).max(1e9),
            }),
          )
          .min(2)
          .max(8),
      }),
    )
    .max(4000),
});
export type Business = z.infer<typeof businessSchema>;
export const businessesSchema = z.object({
  coffee: businessSchema.optional(),
  market: businessSchema.optional(),
  laundry: businessSchema.optional(),
});
export function balances(b: Business) {
  const result = Object.fromEntries(accounts.map((a) => [a, 0])) as Record<
    Account,
    number
  >;
  for (const entry of b.journal)
    for (const line of entry.lines) result[line.account] += line.amount;
  return result;
}
export function validateBusiness(b: Business) {
  const ids = new Set<number>();
  const running = Object.fromEntries(accounts.map((a) => [a, 0])) as Record<
    Account,
    number
  >;
  let previous = 0;
  for (const j of b.journal) {
    if (
      ids.has(j.id) ||
      j.id <= previous ||
      j.id > b.revision ||
      j.lines.reduce((sum, l) => sum + l.amount, 0) !== 0
    )
      throw new Error("Invalid business journal");
    previous = j.id;
    ids.add(j.id);
    for (const line of j.lines) running[line.account] += line.amount;
    for (const [key, value] of Object.entries(running))
      if (
        !Number.isSafeInteger(value) ||
        Math.abs(value) > 1e9 ||
        (!["equity", "revenue"].includes(key) && value < 0)
      )
        throw new Error("Invalid business journal prefix");
  }
  const a = balances(b);
  for (const [key, value] of Object.entries(a)) {
    if (
      !Number.isSafeInteger(value) ||
      Math.abs(value) > 1e9 ||
      (!["equity", "revenue"].includes(key) && value < 0)
    )
      throw new Error("Invalid business balance");
  }
  if (
    a.revenue > 0 ||
    a.inventory !== b.stock.a.value + b.stock.b.value ||
    a.transit !== b.shipments.reduce((v, s) => v + s.cost, 0) ||
    a.wip !== (b.active?.cost ?? 0) ||
    (!b.equipment && a.equipment !== 0)
  )
    throw new Error("Invalid business assets");
  for (const lot of Object.values(b.stock))
    if (lot.qty === 0 && lot.value !== 0)
      throw new Error("Invalid stock value");
  if (
    b.active &&
    (b.active.id > b.revision || b.active.mistakes > b.active.step)
  )
    throw new Error("Invalid business order");
  if (
    new Set(b.shipments.map((s) => s.id)).size !== b.shipments.length ||
    b.shipments.some((s) => s.id > b.revision)
  )
    throw new Error("Invalid shipment");
}
