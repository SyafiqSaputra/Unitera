import "server-only";
import { cache } from "react";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const settingsSchema = z.object({
  id: z.uuid(), slug: z.string(), name: z.string(), description: z.string(), location: z.string(),
  timezone: z.string(), startsAt: z.string(), endsAt: z.string(), terms: z.string(),
  registrationOpensAt: z.string(), registrationClosesAt: z.string(), capacity: z.number(),
});

const publicEventSchema = settingsSchema.extend({
  termsVersion: z.number(), availableSlots: z.number(), registrationOpen: z.boolean(),
  registrationPhase: z.enum(["UPCOMING", "OPEN", "CLOSED", "ONGOING"]).optional(),
  departments: z.array(z.object({ id: z.uuid(), name: z.string() })),
});

const adminEventSchema = settingsSchema.extend({
  status: z.string(), version: z.number(), registrationClosed: z.boolean(), departments: z.array(z.string()),
});

export type AdminEvent = z.infer<typeof adminEventSchema>;
export type PublicEvent = z.infer<typeof publicEventSchema>;

export const getPublicEvent = cache(async (slug?: string): Promise<PublicEvent | null> => {
  // The Phase 1 design preview can still run without a configured backend.
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return null;
  const client = await createSupabaseServerClient(false);
  const { data, error } = await client.rpc("get_public_event", slug === undefined ? {} : { p_slug: slug });
  if (error) throw new Error("Informasi acara belum dapat dimuat.");
  return data === null ? null : publicEventSchema.parse(data);
});

export async function listAdminEvents() {
  const client = await createSupabaseServerClient(false);
  const { data, error } = await client.rpc("list_admin_events");
  if (error) throw new Error("Daftar acara belum dapat dimuat.");
  return z.array(adminEventSchema).parse(data);
}

export function eventTime(value: string, timeZone: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long", timeStyle: "short", timeZone,
  }).format(new Date(value));
}
