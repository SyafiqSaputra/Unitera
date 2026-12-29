import { z } from "zod";
import { getAccount } from "@/features/identity/account";
import { getRegistration } from "@/features/registrations/registration";
import { apiError, apiResult } from "@/features/shared/http";

export async function GET(request: Request) {
  const eventId = z.uuid().safeParse(new URL(request.url).searchParams.get("eventId"));
  if (!eventId.success) return apiError(400, "INVALID_FORMAT", "ID acara tidak valid.");
  try {
    if (!await getAccount()) return apiError(401, "UNAUTHENTICATED", "Login dengan email terverifikasi.");
    const registration = await getRegistration(eventId.data);
    return registration ? apiResult(registration) : apiError(404, "NOT_FOUND", "Pendaftaran belum tersedia.");
  } catch {
    return apiError(500, "REQUEST_FAILED", "Status pendaftaran belum dapat dimuat.");
  }
}
