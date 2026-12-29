import "server-only";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const staffEntry = z.object({
  id: z.uuid(), email: z.email(),
  role: z.enum(["REGISTRATION_STAFF", "MISSION_JUDGE"]),
  status: z.enum(["PENDING", "SENT", "FAILED", "ACCEPTED", "REVOKED"]),
});

export async function listStaff(eventId: string) {
  const client = await createSupabaseServerClient(false);
  const { data, error } = await client.rpc("list_staff", { p_event_id: eventId });
  if (error) throw new Error("Daftar staf belum dapat dimuat.");
  return z.array(staffEntry).parse(data);
}
