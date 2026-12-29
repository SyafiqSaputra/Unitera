"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { describeDatabaseError } from "@/features/shared/database-error";
import type { FormState } from "@/features/shared/form-state";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { missionSchema, sessionSchema } from "./contract";

const edit = z.object({ eventId: z.uuid(), version: z.coerce.number().int().nonnegative() });
const scheduleEdit = edit.extend({ teamVersion: z.coerce.number().int().positive() });

function readJson(form: FormData, name: string): unknown {
  try { return JSON.parse(String(form.get(name))); } catch { return null; }
}

export async function submitMissions(_previous: FormState, form: FormData): Promise<FormState> {
  const params = edit.safeParse(Object.fromEntries(form));
  const missions = z.array(missionSchema).length(4).safeParse(readJson(form, "missions"));
  if (!params.success || !missions.success) return { error: "Periksa arena, durasi, kapasitas, dan rubrik keempat misi." };
  const { eventId, version } = params.data;
  const client = await createSupabaseServerClient();
  const { error } = await client.rpc("save_missions", { p_event_id: eventId, p_version: version, p_missions: missions.data });
  if (error) return { error: describeDatabaseError(error).message };
  revalidatePath("/admin/events/" + eventId + "/schedule");
  return { message: "Konfigurasi misi disimpan." };
}

export async function submitSchedule(_previous: FormState, form: FormData): Promise<FormState> {
  const params = scheduleEdit.extend({ transition: z.coerce.number().int().min(0).max(120) }).safeParse(Object.fromEntries(form));
  const sessions = z.array(sessionSchema).min(1).safeParse(readJson(form, "sessions"));
  if (!params.success || !sessions.success) return { error: "Periksa waktu berformat ISO beserta offset, tim, dan juri tiap sesi." };
  const { eventId, version, teamVersion, transition } = params.data;
  const client = await createSupabaseServerClient();
  const { error } = await client.rpc("save_schedule", {
    p_event_id: eventId, p_version: version, p_team_version: teamVersion, p_transition: transition, p_sessions: sessions.data,
  });
  if (error) return { error: describeDatabaseError(error).message };
  revalidatePath("/admin/events/" + eventId + "/schedule");
  return { message: "Draf jadwal disimpan." };
}

export async function releaseSchedule(_previous: FormState, form: FormData): Promise<FormState> {
  const params = scheduleEdit.safeParse(Object.fromEntries(form));
  if (!params.success) return { error: "Perintah publikasi belum valid." };
  const { eventId, version, teamVersion } = params.data;
  const client = await createSupabaseServerClient();
  const { error } = await client.rpc("publish_schedule", { p_event_id: eventId, p_version: version, p_team_version: teamVersion });
  if (error) return { error: describeDatabaseError(error).message };
  revalidatePath("/admin/events/" + eventId + "/schedule");
  revalidatePath("/admin/events/" + eventId + "/teams");
  revalidatePath("/participant/schedule");
  revalidatePath("/judge");
  revalidatePath("/event/[slug]", "page");
  revalidatePath("/event/[slug]/schedule", "page");
  return { message: "Jadwal telah dipublikasikan." };
}
