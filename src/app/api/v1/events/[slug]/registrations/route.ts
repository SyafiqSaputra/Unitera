import { z } from "zod";
import { getAccount } from "@/features/identity/account";
import { listReviews } from "@/features/registrations/review";
import { reviewFilters } from "@/features/registrations/review-contract";
import { apiError, apiResult } from "@/features/shared/http";

export async function GET(request: Request, { params }: RouteContext<"/api/v1/events/[slug]/registrations">) {
  const { slug } = await params;
  const query = new URL(request.url).searchParams;
  const filters = reviewFilters.safeParse({
    search: query.get("q") ?? undefined, status: query.get("status") ?? undefined,
    department: query.get("department") ?? undefined, page: query.get("page") ?? undefined,
  });
  if (!z.uuid().safeParse(slug).success || !filters.success) return apiError(400, "INVALID_FILTER", "ID acara atau filter tidak valid.");

  try {
    if (!await getAccount()) return apiError(401, "UNAUTHENTICATED", "Login dengan akun terverifikasi.");
    const result = await listReviews(slug, filters.data);
    return result.ok ? apiResult(result.data) : apiError(result.status, result.code, result.message);
  } catch {
    return apiError(500, "REQUEST_FAILED", "Daftar pendaftaran belum dapat dimuat.");
  }
}
