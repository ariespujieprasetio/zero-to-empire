import { beforeAll, afterAll, it, expect } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
const db = new PGlite();
const alice = "00000000-0000-4000-8000-000000000001",
  bob = "00000000-0000-4000-8000-000000000002";
// Minimal money/inventory fixture: SQL validates financial integrity; full client schema is separately tested.
const state = {
  schemaVersion: 1,
  balance: 500000,
  ledger: [{ id: "opening", amount: 500000 }],
  food: 1,
};
async function actor(id: string, role = "authenticated") {
  await db.exec(`reset role; set role ${role};`);
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id]);
}
async function commit(expected: number, id: string, payload: unknown = state) {
  return (
    await db.query<{ result: { status: string; revision: number } }>(
      "select public.commit_game_save($1,$2,$3,$4::jsonb) as result",
      ["main", expected, id, JSON.stringify(payload)],
    )
  ).rows[0].result;
}
beforeAll(async () => {
  await db.exec(`create role anon; create role authenticated; create schema auth; create schema storage;
 create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
 create table storage.objects(id bigint generated always as identity,name text,bucket_id text);
 create function storage.foldername(text) returns text[] language sql immutable as $$select string_to_array($1,'/')$$;
 alter table storage.objects enable row level security;
 grant usage on schema public,auth,storage to authenticated,anon;
 grant select,insert on storage.objects to authenticated;
 grant usage on sequence storage.objects_id_seq to authenticated;
 insert into auth.users values('${alice}'),('${bob}');`);
  await db.exec(
    await readFile(
      new URL(
        "../../../supabase/migrations/202612260001_hybrid_saves.sql",
        import.meta.url,
      ),
      "utf8",
    ),
  );
  await db.exec(
    await readFile(
      new URL(
        "../../../supabase/migrations/202612270002_bank_integrity.sql",
        import.meta.url,
      ),
      "utf8",
    ),
  );
}, 30000);
afterAll(async () => {
  await db.close();
});
it("rejects unbacked bank withdrawal atomically and permits conserved deposit", async () => {
  const owner = "00000000-0000-4000-8000-000000000003";
  await db.exec(`reset role; insert into auth.users values('${owner}');`);
  await actor(owner);
  const bad = {
    ...state,
    balance: 550000,
    ledger: [
      ...state.ledger,
      { id: "transfer", amount: 50000, reason: "withdraw" },
    ],
  };
  await expect(
    commit(0, "40000000-0000-4000-8000-000000000001", bad),
  ).rejects.toThrow();
  expect((await db.query("select * from public.game_saves")).rows).toHaveLength(
    0,
  );
  const good = {
    ...state,
    balance: 450000,
    ledger: [
      ...state.ledger,
      { id: "transfer", amount: -50000, reason: "deposit" },
    ],
  };
  expect(await commit(0, "40000000-0000-4000-8000-000000000002", good)).toEqual(
    { status: "saved", revision: 1 },
  );
});
it("commits once, retries identically, conflicts on stale revisions and records versions", async () => {
  await actor(alice);
  const op = "10000000-0000-4000-8000-000000000001";
  expect(await commit(0, op)).toEqual({ status: "saved", revision: 1 });
  expect(await commit(0, op)).toEqual({ status: "saved", revision: 1 });
  expect(await commit(0, "10000000-0000-4000-8000-000000000002")).toEqual({
    status: "conflict",
    revision: 1,
  });
  expect(
    (await db.query("select * from public.save_versions")).rows,
  ).toHaveLength(1);
  await expect(commit(0, op, { ...state, food: 2 })).rejects.toThrow(
    "different payload",
  );
});
it("denies direct writes, cross-account reads and anonymous RPC calls", async () => {
  await actor(bob);
  expect((await db.query("select * from public.game_saves")).rows).toHaveLength(
    0,
  );
  expect(
    (await db.query("select * from public.save_versions")).rows,
  ).toHaveLength(0);
  await expect(
    db.query("update public.game_saves set revision=99"),
  ).rejects.toThrow();
  await actor("", "anon");
  await expect(
    commit(0, "20000000-0000-4000-8000-000000000001"),
  ).rejects.toThrow();
  await actor(bob);
  expect(await commit(0, "20000000-0000-4000-8000-000000000001")).toEqual({
    status: "saved",
    revision: 1,
  });
});
it("rejects money mismatches, duplicate ledger ids and invalid inventory", async () => {
  await actor(alice);
  const id = "30000000-0000-4000-8000-000000000001";
  await expect(commit(1, id, { ...state, balance: 9 })).rejects.toThrow(
    "Ledger invariant",
  );
  await expect(
    commit(1, id, {
      ...state,
      balance: 1000000,
      ledger: [...state.ledger, ...state.ledger],
    }),
  ).rejects.toThrow("Ledger invariant");
  await expect(commit(1, id, { ...state, food: 100 })).rejects.toThrow(
    "inventory",
  );
});
it("private Storage policies isolate owner paths", async () => {
  await actor(alice);
  await db.query("insert into storage.objects(name,bucket_id) values($1,$2)", [
    `${alice}/recovery.json`,
    "save-recovery",
  ]);
  await expect(
    db.query("insert into storage.objects(name,bucket_id) values($1,$2)", [
      `${bob}/forged.json`,
      "save-recovery",
    ]),
  ).rejects.toThrow();
  await actor(bob);
  expect((await db.query("select * from storage.objects")).rows).toHaveLength(
    0,
  );
});

it("read-only readiness SQL reports bank constraint drift without reading saves", async () => {
  await db.exec("reset role");
  const sql = await readFile(
    new URL("../../../supabase/checks/phase1_readiness.sql", import.meta.url),
    "utf8",
  );
  const results = await db.exec(sql);
  expect(results[0].rows).toHaveLength(7);
  expect(results[0].rows.every((row) => row.passed === true)).toBe(true);
  await db.exec(
    "begin; alter table public.game_saves drop constraint game_bank_ledger_valid;",
  );
  try {
    const drift = await db.exec(sql);
    expect(
      drift[0].rows.find((row) => row.check_name === "bank:game_saves")?.passed,
    ).toBe(false);
  } finally {
    await db.exec("rollback");
  }
});
