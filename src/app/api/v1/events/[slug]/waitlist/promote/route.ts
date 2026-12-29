import { handleReviewRequest } from "@/features/registrations/review-http";

export async function POST(request: Request, { params }: RouteContext<"/api/v1/events/[slug]/waitlist/promote">) {
  const { slug } = await params;
  return handleReviewRequest(request, slug, undefined, "PROMOTE");
}
