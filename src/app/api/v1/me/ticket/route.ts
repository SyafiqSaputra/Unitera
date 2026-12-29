import QRCode from "qrcode";
import { z } from "zod";
import { getAccount } from "@/features/identity/account";
import { getOwnTicket } from "@/features/registrations/ticket";
import { apiError } from "@/features/shared/http";

export async function GET(request: Request) {
  const eventId = z.uuid().safeParse(new URL(request.url).searchParams.get("eventId"));
  if (!eventId.success) return apiError(400, "INVALID_FORMAT", "ID acara tidak valid.");
  try {
    if (!await getAccount()) return apiError(401, "UNAUTHENTICATED", "Login untuk melihat tiket.");
    const ticket = await getOwnTicket(eventId.data);
    if (!ticket) return apiError(404, "NOT_FOUND", "Tiket aktif belum tersedia.");

    const image = await QRCode.toBuffer(ticket.token, { type: "png", width: 512, margin: 4, errorCorrectionLevel: "M" });
    return new Response(new Uint8Array(image), { headers: {
      "Content-Type": "image/png", "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff",
    } });
  } catch {
    return apiError(500, "REQUEST_FAILED", "Tiket belum dapat dimuat.");
  }
}
