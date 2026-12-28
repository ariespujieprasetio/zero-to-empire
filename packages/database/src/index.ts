import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { validateSave } from "@zte/shared";
import type {
  Database,
  Json,
  CloudSavePort,
  CommitRequest,
  CommitResult,
} from "./types.js";
export * from "./types.js";
export type CloudClient = SupabaseClient<Database>;
export function publicConfig(url?: string, key?: string) {
  if (!url && !key) return null;
  if (!url || !key) throw new Error("Incomplete Supabase configuration");
  const parsed = new URL(url);
  if (
    parsed.protocol !== "https:" ||
    !parsed.hostname.endsWith(".supabase.co") ||
    parsed.username ||
    parsed.password ||
    parsed.pathname !== "/" ||
    parsed.search ||
    parsed.hash
  )
    throw new Error("Use the HTTPS Supabase Cloud project URL");
  if (!key.startsWith("sb_publishable_"))
    throw new Error("Only a Supabase publishable key is accepted");
  return { url: parsed.origin, key };
}
export function cloudClient(
  url?: string,
  key?: string,
  persistSession = true,
): CloudClient | null {
  const config = publicConfig(url, key);
  if (!config) return null;
  return createClient<Database>(config.url, config.key, {
    auth: {
      persistSession,
      autoRefreshToken: persistSession,
      detectSessionInUrl: persistSession,
    },
  });
}
export function cloudSavePort(
  client: CloudClient,
  userId: string,
): CloudSavePort {
  return {
    async read() {
      const token = await verifiedToken(client, userId);
      const { data, error } = await client
        .from("game_saves")
        .select("*")
        .eq("user_id", userId)
        .eq("slot", "main")
        .setHeader("Authorization", `Bearer ${token}`)
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;
      if (!Number.isSafeInteger(data.revision) || data.revision < 1)
        throw new Error("Invalid cloud revision");
      return {
        revision: data.revision,
        state: validateSave(data.state),
        updatedAt: data.updated_at,
      };
    },
    async commit(request: CommitRequest): Promise<CommitResult> {
      const token = await verifiedToken(client, userId);
      const { data, error } = await client
        .rpc("commit_game_save", {
          p_slot: "main",
          p_expected_revision: request.expectedRevision,
          p_operation_id: request.operationId,
          p_state: validateSave(request.state) as unknown as Json,
        })
        .setHeader("Authorization", `Bearer ${token}`);
      if (error) throw error;
      const result = data as { status?: string; revision?: number } | null;
      if (
        !result ||
        !["saved", "conflict"].includes(result.status ?? "") ||
        !Number.isSafeInteger(result.revision) ||
        result.revision! < 0 ||
        (result.status === "saved" &&
          result.revision !== request.expectedRevision + 1)
      )
        throw new Error("Invalid cloud response");
      return result as CommitResult;
    },
  };
}
async function verifiedToken(
  client: CloudClient,
  userId: string,
): Promise<string> {
  const session = await client.auth.getSession();
  const token = session.data.session?.access_token;
  if (session.error || !token) throw new Error("Session unavailable");
  const { data, error } = await client.auth.getUser(token);
  if (error || data.user?.id !== userId)
    throw new Error("Account changed or session expired");
  return token;
}
export async function uploadRecovery(
  client: CloudClient,
  userId: string,
  state: unknown,
) {
  const token = await verifiedToken(client, userId);
  const validated = validateSave(state);
  const path = `${userId}/${globalThis.crypto.randomUUID()}.json`;
  const result = await client.storage
    .from("save-recovery")
    .upload(
      path,
      new Blob([JSON.stringify(validated)], { type: "application/json" }),
      {
        upsert: false,
        contentType: "application/json",
        headers: { Authorization: `Bearer ${token}` },
      },
    );
  if (result.error) throw result.error;
  return result.data.path;
}
