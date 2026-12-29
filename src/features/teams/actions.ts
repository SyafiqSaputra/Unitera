"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { FormState } from "@/features/shared/form-state";
import { describeDatabaseError } from "@/features/shared/database-error";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { publishRoster, saveRoster } from "./teams";

function refreshRoster(eventId: string) {
  revalidatePath("/admin/events/" + eventId + "/teams");
  revalidatePath("/admin/events/" + eventId + "/schedule");
  revalidatePath("/participant/team");
  revalidatePath("/participant/schedule");
}

export async function submitRoster(_previous: FormState, form: FormData): Promise<FormState> {
  const raw = form.get("teams");
  if (typeof raw !== "string") return { error: "Susunan tim belum tersedia." };
  let teams: unknown;
  try {
    teams = JSON.parse(raw);
  } catch {
    return { error: "Susunan tim belum valid." };
  }
  const result = await saveRoster({ ...Object.fromEntries(form), teams, confirm: form.get("confirm") === "on" });
  if (!result.ok) return { error: result.message };
  refreshRoster(result.eventId);
  return { message: "Susunan tim disimpan." };
}

const transitionSchema = z.object({ eventId: z.uuid(), version: z.coerce.number().int().positive() });

export async function publishTeamPlan(_previous: FormState, form: FormData): Promise<FormState> {
  const parsed = transitionSchema.extend({ poolVersion: z.string().regex(/^[0-9a-f]{64}$/) }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Perintah publikasi belum valid." };
  const { eventId, version, poolVersion } = parsed.data;
  const result = await publishRoster(eventId, version, poolVersion);
  if (!result.ok) return { error: result.message };
  refreshRoster(eventId);
  return { message: "Tim telah dipublikasikan." };
}

export async function lockTeamPlan(_previous: FormState, form: FormData): Promise<FormState> {
  const parsed = transitionSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Perintah penguncian belum valid." };
  const { eventId, version } = parsed.data;
  const client = await createSupabaseServerClient();
  const { error } = await client.rpc("lock_teams", { p_event_id: eventId, p_version: version });
  if (error) return { error: describeDatabaseError(error).message };
  refreshRoster(eventId);
  revalidatePath("/admin/events/" + eventId + "/registrations");
  return { message: "Roster tim dikunci." };
}
