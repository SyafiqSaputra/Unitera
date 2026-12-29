import { z } from "zod";
import { getAccount } from "@/features/identity/account";
import { apiError, apiResult } from "@/features/shared/http";
import { getMyTeam } from "@/features/teams/teams";

export async function GET(request: Request) {
  const eventId = z.uuid().safeParse(new URL(request.url).searchParams.get("eventId"));
  if (!eventId.success) return apiError(400, "INVALID_FORMAT", "ID acara tidak valid.");
  try {
    if (!await getAccount()) return apiError(401, "UNAUTHENTICATED", "Masuk untuk melihat tim.");
    const team = await getMyTeam(eventId.data);
    if (!team) return apiError(404, "NOT_FOUND", "Tim belum tersedia.");
    return apiResult(team.needsReview ? { state: team.state, needsReview: true } : team);
  } catch {
    return apiError(500, "REQUEST_FAILED", "Tim belum dapat dimuat.");
  }
}
