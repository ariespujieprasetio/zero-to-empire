import { afterEach, it, expect, vi } from "vitest";
import { cloudClient, cloudSavePort, uploadRecovery } from "./index.js";
import type { GameState } from "@zte/shared";
const state: GameState = {
  schemaVersion: 1,
  name: "Test",
  appearance: "teal",
  background: "local",
  seconds: 1200,
  balance: 500000,
  ledger: [{ id: "opening", amount: 500000, reason: "opening", at: 1200 }],
  hunger: 80,
  energy: 80,
  health: 100,
  happiness: 75,
  reputation: 0,
  food: 0,
  rentedUntil: 0,
  job: "none",
  jobPaused: false,
  deliveries: 0,
  xp: 0,
  position: { x: 0, z: 0 },
  tutorial: true,
  settings: {
    language: "id",
    quality: "low",
    sensitivity: 1,
    invert: false,
    reducedMotion: false,
    forward: "w",
  },
};
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
function fixture() {
  const requests: { url: string; authorization: string | null }[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      requests.push({
        url,
        authorization: new Headers(init?.headers).get("authorization"),
      });
      const result = url.includes("/rpc/")
        ? { status: "saved", revision: 1 }
        : url.includes("/storage/")
          ? { Key: "save-recovery/a/test.json" }
          : null;
      return new Response(JSON.stringify(result), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }),
  );
  // Synthetic fixtures only; every HTTP call is intercepted, never sent to this domain.
  const client = cloudClient(
    "https://fixture.supabase.co",
    "sb_publishable_fixture",
    false,
  )!;
  let token = "account-a-test-token";
  vi.spyOn(client.auth, "getSession").mockImplementation(
    async () =>
      ({ data: { session: { access_token: token } }, error: null }) as Awaited<
        ReturnType<typeof client.auth.getSession>
      >,
  );
  vi.spyOn(client.auth, "getUser").mockImplementation(async (received) => {
    expect(received).toBe("account-a-test-token");
    token = "account-b-test-token";
    return { data: { user: { id: "a" } }, error: null } as Awaited<
      ReturnType<typeof client.auth.getUser>
    >;
  });
  return { client, requests };
}
it("pins verified owner token to RPC even if SDK session changes before request", async () => {
  const { client, requests } = fixture();
  await cloudSavePort(client, "a").commit({
    expectedRevision: 0,
    operationId: crypto.randomUUID(),
    state,
  });
  expect(requests).toHaveLength(1);
  expect(requests[0].authorization).toBe("Bearer account-a-test-token");
});
it("pins token to owner reads and private recovery uploads", async () => {
  const a = fixture();
  await cloudSavePort(a.client, "a").read();
  expect(a.requests[0].authorization).toBe("Bearer account-a-test-token");
  const b = fixture();
  await uploadRecovery(b.client, "a", state);
  expect(b.requests[0].authorization).toBe("Bearer account-a-test-token");
});
it("rejects owner mismatch before issuing any data request", async () => {
  const { client, requests } = fixture();
  await expect(cloudSavePort(client, "b").read()).rejects.toThrow(
    "Account changed",
  );
  expect(requests).toHaveLength(0);
});
