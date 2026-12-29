import { handleReviewRequest } from "@/features/registrations/review-http";

export async function POST(request: Request, { params }: RouteContext<"/api/v1/events/[slug]/registrations/[registrationId]/cancel">) {
  const { slug, registrationId } = await params;
  return handleReviewRequest(request, slug, registrationId, "CANCEL");
}
