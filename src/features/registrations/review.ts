import "server-only";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { describeDatabaseError } from "@/features/shared/database-error";
import { cutoffCommand, reviewCommand, reviewFilters, reviewStatus } from "./review-contract";

export const reviewPageSize = 20;

const baseReceipt = z.object({ id: z.uuid(), registrationNo: z.string(), status: reviewStatus, version: z.number() });
const summaryRow = baseReceipt.extend({
  name: z.string(), department: z.string(), submittedAt: z.string(), waitlistedAt: z.string().nullable(),
});
const listSchema = z.object({
  eventName: z.string(), capacity: z.number(), eventVersion: z.number(),
  reviewCutoff: z.string(), reviewOpen: z.boolean(), confirmed: z.number(), firstEligible: z.uuid().nullable(),
  total: z.number(), counts: z.partialRecord(reviewStatus, z.number()),
  departments: z.array(z.object({ id: z.uuid(), name: z.string() })), rows: z.array(summaryRow),
});
const detailSchema = baseReceipt.extend({
  name: z.string(), employeeId: z.string(), email: z.string(), phone: z.string(),
  department: z.string(), reason: z.string().nullable(), reviewOpen: z.boolean(),
});

export async function listReviews(eventId: string, filters: z.infer<typeof reviewFilters>) {
  const client = await createSupabaseServerClient(false);
  const { data, error } = await client.rpc("list_event_registrations", {
    p_event_id: eventId, p_search: filters.search || undefined, p_status: filters.status,
    p_department: filters.department, p_limit: reviewPageSize, p_offset: (filters.page - 1) * reviewPageSize,
  });
  if (error) return { ok: false as const, ...describeDatabaseError(error) };
  return { ok: true as const, data: listSchema.parse(data) };
}

export async function getReview(eventId: string, registrationId: string) {
  const client = await createSupabaseServerClient(false);
  const { data, error } = await client.rpc("get_event_registration", {
    p_event_id: eventId, p_registration_id: registrationId,
  });
  if (error) return { ok: false as const, ...describeDatabaseError(error) };
  if (!data) return { ok: false as const, status: 404, code: "NOT_FOUND", message: "Pendaftaran tidak tersedia." };
  return { ok: true as const, data: detailSchema.parse(data) };
}

export async function runReview(raw: unknown) {
  const command = reviewCommand.safeParse(raw);
  if (!command.success) return { ok: false as const, status: 422, code: "INVALID_REVIEW", message: "Periksa data pemeriksaan." };

  const { eventId, registrationId, requestKey, version, action, eligible, reason } = command.data;
  const client = await createSupabaseServerClient();
  const { data, error } = await client.rpc("process_registration_review", {
    p_event_id: eventId, p_registration_id: registrationId, p_key: requestKey, p_version: version,
    p_action: action, p_eligibility: eligible, p_reason: reason || undefined,
  });
  if (error) return { ok: false as const, ...describeDatabaseError(error) };
  return { ok: true as const, data: baseReceipt.parse(data) };
}

export async function updateReviewCutoff(raw: unknown) {
  const command = cutoffCommand.safeParse(raw);
  if (!command.success) {
    return { ok: false as const, status: 422, code: "INVALID_CUTOFF", message: "Masukkan waktu ISO dan offset yang valid." };
  }
  const client = await createSupabaseServerClient();
  const { error } = await client.rpc("set_review_cutoff", {
    p_event_id: command.data.eventId, p_version: command.data.version, p_cutoff: command.data.cutoff,
  });
  if (error?.code === "23514") {
    return { ok: false as const, status: 422, code: "INVALID_CUTOFF", message: "Batas review harus berada di antara penutupan registrasi dan mulai acara." };
  }
  if (error) return { ok: false as const, ...describeDatabaseError(error) };
  return { ok: true as const };
}
