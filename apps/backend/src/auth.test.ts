import "reflect-metadata";
import { it, expect } from "vitest";
import { AuthGuard, type AccountRequest } from "./auth.js";
import type { ExecutionContext } from "@nestjs/common";
import type { CloudClient } from "@zte/database";
const context = (r: AccountRequest) =>
  ({
    switchToHttp: () => ({ getRequest: () => r }),
  }) as unknown as ExecutionContext;
it("rejects missing bearer and fails closed when cloud is not configured", async () => {
  const g = new AuthGuard(null);
  await expect(g.canActivate(context({ headers: {} }))).rejects.toThrow(
    "Unauthorized",
  );
  await expect(
    g.canActivate(context({ headers: { authorization: "Bearer test" } })),
  ).rejects.toThrow("not configured");
});
it("uses verified auth service identity, never a caller-selected owner", async () => {
  let token = "";
  const client = {
    auth: {
      getUser: async (t: string) => {
        token = t;
        return { data: { user: { id: "verified-owner" } }, error: null };
      },
    },
  } as unknown as CloudClient;
  const request: AccountRequest = {
    headers: { authorization: "Bearer test-token" },
    account: { id: "forged" },
  };
  await new AuthGuard(client).canActivate(context(request));
  expect(token).toBe("test-token");
  expect(request.account!.id).toBe("verified-owner");
});
it("rejects invalid tokens even when a payload claims a user", async () => {
  const client = {
    auth: {
      getUser: async () => ({ data: { user: null }, error: Error("bad") }),
    },
  } as unknown as CloudClient;
  await expect(
    new AuthGuard(client).canActivate(
      context({ headers: { authorization: "Bearer invalid" } }),
    ),
  ).rejects.toThrow("Unauthorized");
});
