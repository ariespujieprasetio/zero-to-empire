import {
  balances,
  validateSave,
  type Account,
  type Business,
  type BusinessKind,
  type GameState,
} from "@zte/shared";
import { advance, transact } from "./index.js";
export { balances, type BusinessKind } from "@zte/shared";
export const BUSINESSES = {
  coffee: {
    venue: "coffee",
    x: -5,
    z: -3,
    equipment: 70000,
    inputs: [3000, 2000],
    recipe: [1, 1],
    price: 12000,
    capacity: 6,
    utilities: 3000,
  },
  market: {
    venue: "store",
    x: 5,
    z: -21,
    equipment: 60000,
    inputs: [2000, 1500],
    recipe: [1, 2],
    price: 15000,
    capacity: 8,
    utilities: 2000,
  },
  laundry: {
    venue: "workshop",
    x: -22,
    z: 10,
    equipment: 90000,
    inputs: [2000, 1000],
    recipe: [1, 1],
    price: 18000,
    capacity: 4,
    utilities: 5000,
  },
} as const;
export const businessBusy = (s: GameState) =>
  Object.values(s.businesses ?? {}).some((b) => b?.active);
export function atBusiness(s: GameState, kind: BusinessKind) {
  const p = BUSINESSES[kind];
  return Math.hypot(s.position.x - p.x, s.position.z - p.z) <= 2.8;
}
export function businessReport(b: Business) {
  const a = balances(b),
    revenue = Math.abs(a.revenue);
  const expenses =
    a.rent + a.utilities + a.wages + a.marketing + a.loss + a.license;
  return {
    ...a,
    revenue,
    expenses,
    gross: revenue - a.cogs,
    profit: revenue - a.cogs - expenses,
  };
}
export function businessDemand(s: GameState, kind: BusinessKind) {
  const b = s.businesses?.[kind];
  if (!b) return 0;
  const c = BUSINESSES[kind],
    day = Math.floor(s.seconds / 3600);
  return Math.max(
    0,
    Math.min(
      c.capacity + (b.worker ? 2 : 0),
      Math.floor((c.capacity * c.price) / b.price) +
        Math.floor((b.satisfaction - 60) / 20) +
        (b.marketingUntil > s.seconds ? 2 : 0) -
        (day % 7 === 2 ? 2 : 0),
    ),
  );
}
export function businessTask(kind: BusinessKind, b: Business) {
  const step = b.active?.step ?? 3;
  return kind === "coffee"
    ? ["espresso", "milk", "serve"][step]
    : kind === "market"
      ? ["water", "two-snacks", String(50000 - (b.active?.price ?? b.price))][
          step
        ]
      : ["sort", "wash", "dry"][step];
}
export type BusinessAction =
  | { type: "open" | "fund" | "withdraw"; amount: number }
  | {
      type:
        | "equipment"
        | "renew"
        | "maintenance"
        | "marketing"
        | "receive"
        | "cancel"
        | "finish"
        | "wait";
    }
  | { type: "staff"; role: "worker" | "manager"; hire: boolean }
  | { type: "price"; amount: number }
  | { type: "order"; slot: "a" | "b"; qty: number; express: boolean }
  | { type: "start"; automatic: boolean }
  | { type: "answer"; id: number; step: number; answer: string };
// Copy-on-command: validation failures never partially debit the player or consume stock.
export function businessCommand(
  state: GameState,
  kind: BusinessKind,
  revision: number,
  action: BusinessAction,
): boolean {
  try {
    const s = structuredClone(state),
      config = BUSINESSES[kind];
    let b = s.businesses?.[kind];
    if ((b?.revision ?? 0) !== revision || revision >= 100000) return false;
    const onsite = atBusiness(s, kind),
      id = revision + 1;
    const require = (ok: unknown) => {
      if (!ok) throw new Error("Business requirements not met");
    };
    const post = (
      reason: string,
      lines: Partial<Record<Account, number>>,
      walletId?: string,
    ) => {
      b!.journal.push({
        id,
        at: s.seconds,
        reason,
        walletId,
        lines: Object.entries(lines).map(([account, amount]) => ({
          account: account as Account,
          amount,
        })),
      });
    };
    const pay = (amount: number, account: Account, reason: string) => {
      require(
        Number.isSafeInteger(amount) &&
          amount > 0 &&
          balances(b!).cash >= amount,
      );
      post(reason, { cash: -amount, [account]: amount });
    };
    const wallet = (amount: number) => {
      const key = `business-${kind}-${id}`;
      require(
        transact(
          s,
          key,
          amount,
          amount < 0 ? "business:fund" : "business:withdraw",
        ),
      );
      return key;
    };
    if (action.type === "open") {
      require(
        !b &&
          onsite &&
          Number.isSafeInteger(action.amount) &&
          action.amount >= 150000,
      );
      b = {
        revision: 0,
        price: config.price,
        leaseUntil: s.seconds + 25200,
        equipment: false,
        worker: false,
        manager: false,
        condition: 100,
        satisfaction: 60,
        marketingUntil: 0,
        lastDay: -1,
        completed: 0,
        stock: { a: { qty: 0, value: 0 }, b: { qty: 0, value: 0 } },
        shipments: [],
        active: null,
        journal: [],
      };
      s.businesses ??= {};
      s.businesses[kind] = b;
      post(
        "opening",
        {
          cash: action.amount - 45000,
          equity: -action.amount,
          license: 15000,
          rent: 30000,
        },
        wallet(-action.amount),
      );
    } else {
      require(b);
      if (!b) return false;
      switch (action.type) {
        case "fund":
        case "withdraw": {
          require(Number.isSafeInteger(action.amount) && action.amount > 0);
          const amount =
            action.type === "fund" ? action.amount : -action.amount;
          require(amount > 0 || balances(b).cash >= -amount);
          post(action.type, { cash: amount, equity: -amount }, wallet(-amount));
          break;
        }
        case "price":
          require(
            !b.active &&
              Number.isSafeInteger(action.amount) &&
              action.amount >= 1000 &&
              action.amount <= 50000,
          );
          b.price = action.amount;
          break;
        case "equipment":
          require(onsite && !b.equipment);
          pay(config.equipment, "equipment", "equipment");
          b.equipment = true;
          break;
        case "renew":
          require(b.leaseUntil <= s.seconds);
          pay(30000, "rent", "lease-7-days");
          b.leaseUntil = s.seconds + 25200;
          break;
        case "maintenance":
          require(!b.active && b.condition < 100);
          pay(10000, "utilities", "maintenance");
          b.condition = 100;
          break;
        case "marketing":
          require(b.marketingUntil <= s.seconds);
          pay(10000, "marketing", "campaign");
          b.marketingUntil = s.seconds + 7200;
          break;
        case "staff":
          require(!b.active && b[action.role] !== action.hire);
          if (action.hire) {
            require(
              action.role !== "manager" ||
                (b.completed >= 3 && b.satisfaction >= 50),
            );
            pay(10000, "wages", `hire-${action.role}`);
          }
          b[action.role] = action.hire;
          break;
        case "order": {
          require(
            Number.isSafeInteger(action.qty) &&
              action.qty >= 1 &&
              action.qty <= 100 &&
              b.shipments.length < 10,
          );
          const slot = action.slot,
            index = slot === "a" ? 0 : 1;
          const cost =
            (config.inputs[index] * action.qty * (action.express ? 11 : 10)) /
            10;
          pay(cost, "transit", "supplier");
          b.shipments.push({
            id,
            slot,
            qty: action.qty,
            cost,
            readyAt:
              s.seconds +
              (action.express
                ? 0
                : Math.floor(s.seconds / 3600) % 7 === 3
                  ? 150
                  : 75),
          });
          break;
        }
        case "receive": {
          require(onsite);
          const due = b.shipments.filter((p) => p.readyAt <= s.seconds);
          require(due.length);
          const cost = due.reduce((v, p) => v + p.cost, 0);
          for (const p of due) {
            b.stock[p.slot].qty += p.qty;
            b.stock[p.slot].value += p.cost;
          }
          b.shipments = b.shipments.filter((p) => p.readyAt > s.seconds);
          post("delivery", { transit: -cost, inventory: cost });
          break;
        }
        case "start": {
          const hour = (s.seconds % 3600) / 150,
            day = Math.floor(s.seconds / 3600);
          require(
            !businessBusy(s) &&
              !s.careers?.active &&
              !["accepted", "carrying"].includes(s.job),
          );
          require(
            b.equipment &&
              b.leaseUntil > s.seconds &&
              b.condition >= 30 &&
              b.lastDay !== day &&
              hour >= 8 &&
              hour < 20 &&
              s.energy >= 30 &&
              s.hunger >= 15,
          );
          require(action.automatic ? b.manager && b.completed >= 3 : onsite);
          const units = Math.min(
            businessDemand(s, kind),
            Math.floor(b.stock.a.qty / config.recipe[0]),
            Math.floor(b.stock.b.qty / config.recipe[1]),
          );
          require(units > 0);
          const wages = (b.worker ? 10000 : 0) + (b.manager ? 15000 : 0),
            fees = wages + config.utilities;
          require(balances(b).cash >= fees);
          let cost = 0;
          for (const [i, slot] of (["a", "b"] as const).entries()) {
            const lot = b.stock[slot],
              qty = units * config.recipe[i],
              value = Math.floor((lot.value * qty) / lot.qty);
            lot.qty -= qty;
            lot.value -= value;
            cost += value;
          }
          post("shift-start", {
            inventory: -cost,
            wip: cost,
            cash: -fees,
            wages,
            utilities: config.utilities,
          });
          b.active = {
            id,
            units,
            cost,
            price: b.price,
            step: 0,
            mistakes: 0,
            automatic: action.automatic,
            readyAt: s.seconds,
          };
          b.lastDay = day;
          break;
        }
        case "answer": {
          const a = b.active;
          require(
            a &&
              onsite &&
              !a.automatic &&
              a.id === action.id &&
              a.step === action.step &&
              a.step < 3 &&
              a.readyAt <= s.seconds,
          );
          if (!a) return false;
          if (businessTask(kind, b) !== action.answer) a.mistakes++;
          a.step++;
          advance(s, 50);
          s.energy = Math.max(0, s.energy - 3);
          if (kind === "laundry" && a.step === 2) a.readyAt = s.seconds + 150;
          break;
        }
        case "wait":
          require(onsite && b.active && b.active.readyAt > s.seconds);
          advance(s, b.active!.readyAt - s.seconds);
          break;
        case "finish": {
          const a = b.active;
          require(
            a && (a.automatic || onsite) && (a.automatic || a.step === 3),
          );
          if (!a) return false;
          require(!a.automatic || (s.energy >= 30 && s.hunger >= 15));
          const mistakes = a.automatic ? 1 : a.mistakes;
          const revenue = Math.max(0, a.units - mistakes) * a.price;
          post("sales", {
            cash: revenue,
            revenue: -revenue,
            wip: -a.cost,
            cogs: a.cost,
          });
          if (a.automatic) {
            advance(s, 600);
            s.energy = Math.max(0, s.energy - 18);
          }
          b.satisfaction = Math.max(
            0,
            Math.min(
              100,
              b.satisfaction + (mistakes === 0 ? 5 : -mistakes * 5),
            ),
          );
          b.condition = Math.max(
            0,
            b.condition - (kind === "laundry" ? 10 : 5),
          );
          b.completed++;
          b.active = null;
          break;
        }
        case "cancel":
          require(b.active);
          post("discard-order", { wip: -b.active!.cost, loss: b.active!.cost });
          b.active = null;
          break;
      }
    }
    b.revision = id;
    Object.assign(state, validateSave(s));
    return true;
  } catch {
    return false;
  }
}
