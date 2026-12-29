import "server-only";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { describeDatabaseError } from "@/features/shared/database-error";

export const phoneSchema = z.string().trim().max(40).transform((value) => value.replace(/[ ()-]/g, ""))
  .pipe(z.string().regex(/^\+?[0-9]{8,15}$/, "Masukkan nomor WhatsApp yang valid."));

const inputSchema = z.object({
  eventId: z.uuid(),
  name: z.string().trim().min(1).max(160),
  employeeId: z.string().trim().min(1).max(80),
  departmentId: z.uuid(),
  phone: phoneSchema,
  workArea: z.string().trim().max(160).optional(),
  preference: z.string().trim().max(500).optional(),
  termsVersion: z.coerce.number().int().positive(),
  consent: z.literal(true),
});

const receiptSchema = z.object({ id: z.uuid(), registrationNo: z.string(), status: z.string() });
const profileSchema = receiptSchema.extend({
  name: z.string(), employeeId: z.string(), phone: z.string(), department: z.string(),
  workArea: z.string().nullable(), version: z.number(), reason: z.string().nullable().optional(),
});

export async function getRegistration(eventId: string) {
  const client = await createSupabaseServerClient(false);
  const { data, error } = await client.rpc("get_my_registration", { p_event_id: eventId });
  if (error) throw new Error("Status registrasi belum dapat dimuat.");
  return data === null ? null : profileSchema.parse(data);
}

export async function submitRegistration(raw: unknown, requestKey: unknown) {
  const result = inputSchema.safeParse(raw);
  const key = z.uuid().safeParse(requestKey);
  if (!result.success || !key.success) {
    return {
      ok: false as const, status: 422, code: "INVALID_INPUT", message: "Periksa data dan persetujuan Anda.",
      fields: result.success ? {} : z.flattenError(result.error).fieldErrors,
    };
  }
  const { eventId, ...payload } = result.data;
  const client = await createSupabaseServerClient();
  const { data, error } = await client.rpc("submit_registration", {
    p_event_id: eventId, p_request_key: key.data, p_data: payload,
  });

  if (error) return { ok: false as const, fields: {}, ...describeDatabaseError(error) };
  return { ok: true as const, data: receiptSchema.parse(data) };
}
