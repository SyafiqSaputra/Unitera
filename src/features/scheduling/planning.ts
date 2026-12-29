import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { describeDatabaseError } from "@/features/shared/database-error";
import { planningSchema, publishedSchema } from "./contract";

export async function getSchedulePlanning(eventId: string) {
  const client = await createSupabaseServerClient(false);
  const { data, error } = await client.rpc("get_schedule_planning", { p_event_id: eventId });
  return error ? { ok: false as const, ...describeDatabaseError(error) } : { ok: true as const, data: planningSchema.parse(data) };
}

const scheduleRpc = { public: "get_public_schedule", participant: "get_my_schedule", judge: "get_judge_schedule" } as const;

export async function getPublishedSchedule(eventId: string, audience: keyof typeof scheduleRpc) {
  const client = await createSupabaseServerClient(false);
  const { data, error } = await client.rpc(scheduleRpc[audience], { p_event_id: eventId });
  if (error) throw new Error("Jadwal belum dapat dimuat.");
  return data === null ? null : publishedSchema.parse(data);
}

export function getNextScheduleIndex(slots: readonly { endsAt: string }[]) {
  const now = Date.now();
  return slots.findIndex(({ endsAt }) => Date.parse(endsAt) > now);
}
