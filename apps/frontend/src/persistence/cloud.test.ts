import { afterEach, it, expect, vi } from "vitest";
import { CloudSession } from "./cloud";
import type { CloudClient } from "@zte/database";
afterEach(() => {
  vi.unstubAllGlobals();
});
it("missing Web Locks is reported without marking a session connected", async () => {
  vi.stubGlobal("window", new EventTarget());
  const client = {
    auth: {
      onAuthStateChange: () => ({
        data: { subscription: { unsubscribe() {} } },
      }),
    },
  } as unknown as CloudClient;
  const session = new CloudSession(() => {}, client, undefined);
  session.userId = "test";
  try {
    await expect(session.connect()).rejects.toThrow("Web Locks");
    expect(session.connected).toBe(false);
    expect(session.error).toBe(true);
  } finally {
    session.dispose();
  }
});
it("signout stops synchronization immediately even when provider signout fails", async () => {
  vi.stubGlobal("window", new EventTarget());
  const client = {
    auth: {
      onAuthStateChange: () => ({
        data: { subscription: { unsubscribe() {} } },
      }),
      signOut: async () => ({ error: Error("offline") }),
    },
  } as unknown as CloudClient;
  const session = new CloudSession(() => {}, client, undefined);
  session.connected = true;
  try {
    await expect(session.signOut()).rejects.toThrow("offline");
    expect(session.connected).toBe(false);
  } finally {
    session.dispose();
  }
});
