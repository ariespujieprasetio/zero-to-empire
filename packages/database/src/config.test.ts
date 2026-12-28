import { it, expect } from "vitest";
import { publicConfig } from "./index.js";
it("has an explicit unconfigured local mode", () =>
  expect(publicConfig()).toBeNull());
it("rejects incomplete config, server-only keys and non-cloud URLs", () => {
  expect(() => publicConfig("https://test.supabase.co")).toThrow();
  expect(() =>
    publicConfig("https://test.supabase.co", "sb_secret_test"),
  ).toThrow();
  expect(() =>
    publicConfig("http://localhost:54321", "sb_publishable_test"),
  ).toThrow();
  expect(() =>
    publicConfig("https://attacker.example", "sb_publishable_test"),
  ).toThrow();
});
