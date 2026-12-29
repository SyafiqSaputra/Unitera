import { apiError, apiResult } from "@/features/shared/http";
import { getPublicEvent } from "@/features/events/events";

export async function GET(_request: Request, { params }: RouteContext<"/api/v1/events/[slug]">) {
  const { slug } = await params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 80) {
    return apiError(404, "NOT_FOUND", "Acara belum tersedia.");
  }
  try {
    const event = await getPublicEvent(slug);
    return event ? apiResult(event) : apiError(404, "NOT_FOUND", "Acara belum tersedia.");
  } catch {
    return apiError(500, "REQUEST_FAILED", "Informasi acara belum dapat dimuat.");
  }
}
