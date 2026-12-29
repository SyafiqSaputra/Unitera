import { z } from "zod";
import { getAccount } from "@/features/identity/account";
import { getReview } from "@/features/registrations/review";
import { apiError, apiResult } from "@/features/shared/http";

const ids = z.object({ slug: z.uuid(), registrationId: z.uuid() });

export async function GET(_request: Request, { params }: RouteContext<"/api/v1/events/[slug]/registrations/[registrationId]">) {
  const parsed = ids.safeParse(await params);
  if (!parsed.success) return apiError(400, "INVALID_FORMAT", "ID acara atau pendaftaran tidak valid.");
  try {
    if (!await getAccount()) return apiError(401, "UNAUTHENTICATED", "Login dengan akun terverifikasi.");
    const result = await getReview(parsed.data.slug, parsed.data.registrationId);
    return result.ok ? apiResult(result.data) : apiError(result.status, result.code, result.message);
  } catch {
    return apiError(500, "REQUEST_FAILED", "Pendaftaran belum dapat dimuat.");
  }
}
