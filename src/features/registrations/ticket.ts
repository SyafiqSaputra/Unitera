import "server-only";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const ticketSchema = z.object({
  ticketNo: z.string(), name: z.string(), department: z.string(), eventName: z.string(),
  issuedAt: z.string(), token: z.uuid(),
});

export async function getOwnTicket(eventId: string) {
  const client = await createSupabaseServerClient(false);
  const { data, error } = await client.rpc("get_my_ticket", { p_event_id: eventId });
  if (error) throw new Error("Tiket belum dapat dimuat.");
  return data === null ? null : ticketSchema.parse(data);
}
