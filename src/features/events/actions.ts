"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { describeDatabaseError } from "@/features/shared/database-error";
import type { FormState } from "@/features/shared/form-state";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const timestamp = z.iso.datetime({ offset: true });
const eventSettings = z.object({
  slug: z.string().trim().max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().trim().min(1).max(140),
  description: z.string().trim().max(3000),
  location: z.string().trim().min(1).max(200),
  timezone: z.string().trim().min(1).max(80),
  capacity: z.coerce.number().int().positive().max(2147483647),
  startsAt: timestamp, endsAt: timestamp,
  registrationOpensAt: timestamp, registrationClosesAt: timestamp,
  terms: z.string().trim().min(1).max(8000),
  departments: z.string().max(15000).transform((value) => value.split("\n").map((line) => line.trim()).filter(Boolean))
    .pipe(z.array(z.string().max(120)).min(1).max(100)),
});

export async function saveEvent(_previous: FormState, form: FormData): Promise<FormState> {
  const settings = eventSettings.safeParse(Object.fromEntries(form));
  const id = form.get("eventId");
  const version = form.get("version");
  const event = id ? z.object({ id: z.uuid(), version: z.coerce.number().int().positive() }).safeParse({ id, version }) : null;
  if (!settings.success || (event && !event.success)) {
    return { error: "Periksa isi pengaturan. Waktu harus berformat ISO dan menyertakan offset." };
  }
  const client = await createSupabaseServerClient();
  const { error } = event?.success
    ? await client.rpc("save_event", { p_event_id: event.data.id, p_version: event.data.version, p_data: settings.data })
    : await client.rpc("create_event", { p_data: settings.data });
  if (error) return { error: describeDatabaseError(error).message };
  revalidatePath("/");
  redirect("/admin");
}

export async function transitionEvent(_previous: FormState, form: FormData): Promise<FormState> {
  const body = z.object({
    eventId: z.uuid(), version: z.coerce.number().int().positive(),
    transition: z.enum(["PUBLISH", "CLOSE_REGISTRATION"]),
  }).safeParse(Object.fromEntries(form));
  if (!body.success) return { error: "Tindakan acara tidak valid." };

  const client = await createSupabaseServerClient();
  const { error } = await client.rpc("transition_event", {
    p_event_id: body.data.eventId, p_version: body.data.version, p_action: body.data.transition,
  });
  if (error) return { error: describeDatabaseError(error).message };
  revalidatePath("/");
  redirect("/admin");
}
