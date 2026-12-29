import { getAccount } from "@/features/identity/account";
import { submitRegistration } from "@/features/registrations/registration";
import { apiError, apiResult } from "@/features/shared/http";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin !== new URL(request.url).origin) return apiError(403, "INVALID_ORIGIN", "Asal permintaan tidak valid.");
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return apiError(400, "INVALID_FORMAT", "Gunakan request JSON.");
  }
  const body = await request.json().catch(() => undefined);
  if (!body) return apiError(400, "INVALID_FORMAT", "Format JSON tidak valid.");
  try {
    if (!await getAccount()) return apiError(401, "UNAUTHENTICATED", "Login dengan email terverifikasi.");
    const result = await submitRegistration(body, request.headers.get("idempotency-key"));
    return result.ok ? apiResult(result.data) : apiError(result.status, result.code, result.message, result.fields);
  } catch {
    return apiError(500, "REQUEST_FAILED", "Pendaftaran belum dapat diproses.");
  }
}
