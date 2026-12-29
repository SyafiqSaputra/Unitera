"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { describeDatabaseError } from "@/features/shared/database-error";
import type { FormState } from "@/features/shared/form-state";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { phoneSchema, submitRegistration } from "./registration";

export async function registerParticipant(_previous: FormState, form: FormData): Promise<FormState> {
  const result = await submitRegistration({
    ...Object.fromEntries(form),
    consent: form.get("consent") === "on",
  }, form.get("requestKey"));
  if (!result.ok) return { error: result.message, fields: result.fields };
  redirect("/participant");
}

export async function updateContact(_previous: FormState, form: FormData): Promise<FormState> {
  const details = z.object({
    eventId: z.uuid(), version: z.coerce.number().int().positive(), phone: phoneSchema,
    workArea: z.string().trim().max(160),
  }).safeParse(Object.fromEntries(form));
  if (!details.success) return { error: "Periksa nomor WhatsApp dan area kerja." };
  const { eventId, version, phone, workArea } = details.data;
  const client = await createSupabaseServerClient();
  const { error } = await client.rpc("update_my_contact", {
    p_event_id: eventId, p_version: version, p_phone: phone, p_work_area: workArea,
  });
  if (error) return { error: describeDatabaseError(error).message };
  redirect("/participant");
}
