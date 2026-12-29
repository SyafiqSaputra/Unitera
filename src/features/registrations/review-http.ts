import "server-only";
import { z } from "zod";
import { getAccount } from "@/features/identity/account";
import { apiError, apiResult } from "@/features/shared/http";
import { runReview } from "./review";

const bodySchema = z.object({
  expectedVersion: z.number().int().positive().optional(),
  version: z.number().int().positive().optional(),
  action: z.enum(["APPROVE", "REJECT"]).optional(),
  eligibilityConfirmed: z.boolean().optional(),
  reason: z.string().trim().max(500).optional(),
  candidateId: z.uuid().optional(),
});

export async function handleReviewRequest(
  request: Request,
  eventId: string,
  registrationId?: string,
  action?: "PROMOTE" | "CANCEL",
) {
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return apiError(403, "INVALID_ORIGIN", "Asal permintaan tidak valid.");
  }
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return apiError(400, "INVALID_FORMAT", "Gunakan request JSON.");
  }
  const body = bodySchema.safeParse(await request.json().catch(() => undefined));
  if (!body.success) return apiError(400, "INVALID_FORMAT", "Format tindakan tidak valid.");
  try {
    if (!await getAccount()) return apiError(401, "UNAUTHENTICATED", "Login dengan akun terverifikasi.");
    const result = await runReview({
      eventId, registrationId: registrationId ?? body.data.candidateId, action: action ?? body.data.action,
      requestKey: request.headers.get("idempotency-key"), version: body.data.expectedVersion ?? body.data.version,
      eligible: body.data.eligibilityConfirmed, reason: body.data.reason,
    });
    return result.ok ? apiResult(result.data) : apiError(result.status, result.code, result.message);
  } catch {
    return apiError(500, "REQUEST_FAILED", "Tindakan review belum dapat diproses.");
  }
}
