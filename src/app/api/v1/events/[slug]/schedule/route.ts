import { getPublicEvent } from "@/features/events/events";
import { getPublishedSchedule } from "@/features/scheduling/planning";
import { apiError, apiResult } from "@/features/shared/http";

export async function GET(_request: Request, { params }: RouteContext<"/api/v1/events/[slug]/schedule">) {
  const { slug } = await params;
  try {
    const event = await getPublicEvent(slug);
    const schedule = event && await getPublishedSchedule(event.id, "public");
    return schedule ? apiResult(schedule) : apiError(404, "NOT_FOUND", "Jadwal belum tersedia.");
  } catch {
    return apiError(500, "REQUEST_FAILED", "Jadwal belum dapat dimuat.");
  }
}
