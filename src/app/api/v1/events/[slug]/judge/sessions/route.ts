import { z } from "zod";
import { getAccount } from "@/features/identity/account";
import { getPublishedSchedule } from "@/features/scheduling/planning";
import { apiError, apiResult } from "@/features/shared/http";

export async function GET(_request: Request, { params }: RouteContext<"/api/v1/events/[slug]/judge/sessions">) {
  const event = z.uuid().safeParse((await params).slug);
  if (!event.success) return apiError(400, "INVALID_FORMAT", "ID acara tidak valid.");
  try {
    const account = await getAccount();
    if (!account) return apiError(401, "UNAUTHENTICATED", "Masuk untuk melihat penugasan.");
    if (!account.roles.some(({ eventId, role }) => eventId === event.data && role === "MISSION_JUDGE")) {
      return apiError(403, "FORBIDDEN", "Akses penugasan tidak tersedia.");
    }
    const schedule = await getPublishedSchedule(event.data, "judge");
    return schedule ? apiResult(schedule) : apiError(404, "NOT_FOUND", "Jadwal penugasan belum tersedia.");
  } catch {
    return apiError(500, "REQUEST_FAILED", "Penugasan belum dapat dimuat.");
  }
}
