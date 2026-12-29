import "server-only";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { describeDatabaseError } from "@/features/shared/database-error";
import { planningSchema, saveRosterSchema } from "./contract";

const teamDto = z.object({
  id: z.uuid(), name: z.string(), number: z.number(), color: z.string().nullable(),
  state: z.enum(["PUBLISHED", "LOCKED"]), needsReview: z.boolean(),
  members: z.array(z.object({ name: z.string(), department: z.string(), captain: z.boolean() })),
});

export async function getTeamPlanning(eventId: string) {
  const client = await createSupabaseServerClient(false);
  const { data, error } = await client.rpc("get_team_planning", { p_event_id: eventId });
  if (error) return { ok: false as const, ...describeDatabaseError(error) };
  return { ok: true as const, data: planningSchema.parse(data) };
}

export async function saveRoster(raw: unknown) {
  const command = saveRosterSchema.safeParse(raw);
  if (!command.success) {
    return { ok: false as const, status: 422, code: "INVALID_TEAM_PLAN", message: "Periksa nama, ketua, dan ukuran tiap tim (4–5 anggota)." };
  }
  const { eventId, version, poolVersion, method, seed, maxSize, teams, mode, confirm, reason } = command.data;
  const client = await createSupabaseServerClient();
  const { error } = await client.rpc("save_teams", {
    p_event_id: eventId, p_version: version, p_pool_version: poolVersion,
    p_method: method, p_seed: seed, p_max_size: maxSize, p_teams: teams, p_mode: mode,
    p_confirm_replace: confirm, p_reason: reason || undefined,
  });
  return error ? { ok: false as const, ...describeDatabaseError(error) } : { ok: true as const, eventId };
}

export async function publishRoster(eventId: string, version: number, poolVersion: string) {
  const client = await createSupabaseServerClient();
  const { error } = await client.rpc("publish_teams", { p_event_id: eventId, p_version: version, p_pool_version: poolVersion });
  return error ? { ok: false as const, ...describeDatabaseError(error) } : { ok: true as const };
}

export async function getMyTeam(eventId: string) {
  const client = await createSupabaseServerClient(false);
  const { data, error } = await client.rpc("get_my_team", { p_event_id: eventId });
  if (error) throw new Error("Informasi tim belum dapat dimuat.");
  return data === null ? null : teamDto.parse(data);
}
