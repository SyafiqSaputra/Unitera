import { z } from "zod";
import { getAccount } from "@/features/identity/account";
import { getPublishedSchedule } from "@/features/scheduling/planning";
import { apiError, apiResult } from "@/features/shared/http";

export async function GET(request: Request) {
  const eventId = z.uuid().safeParse(new URL(request.url).searchParams.get("eventId"));
  if (!eventId.success) return apiError(400, "INVALID_FORMAT", "ID acara tidak valid.");
  try {
    if (!await getAccount()) return apiError(401, "UNAUTHENTICATED", "Masuk untuk melihat jadwal.");
    const schedule = await getPublishedSchedule(eventId.data, "participant");
    return schedule ? apiResult(schedule) : apiError(404, "NOT_FOUND", "Jadwal belum tersedia.");
  } catch {
    return apiError(500, "REQUEST_FAILED", "Jadwal belum dapat dimuat.");
  }
}
