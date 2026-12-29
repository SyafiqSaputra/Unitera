import "server-only";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const accountSchema = z.object({
  email: z.email(),
  superAdmin: z.boolean(),
  pendingStaffInvite: z.boolean(),
  roles: z.array(z.object({
    eventId: z.uuid(),
    role: z.enum(["EVENT_ADMIN", "REGISTRATION_STAFF", "MISSION_JUDGE"]),
  })),
});

export function getOperationalAreas(account: z.infer<typeof accountSchema>) {
  const canManage = account.superAdmin || account.roles.some(({ role }) => role === "EVENT_ADMIN");
  const canJudge = account.roles.some(({ role }) => role === "MISSION_JUDGE");
  return [
    ...(canManage ? [{ href: "/admin", label: "Panel admin" }] : []),
    ...(canJudge ? [{ href: "/judge", label: "Penugasan juri" }] : []),
  ];
}

export async function getAccount() {
  const client = await createSupabaseServerClient(false);
  const { data: { user } } = await client.auth.getUser();
  if (!user?.email_confirmed_at) return null;

  const { data, error } = await client.rpc("get_my_account");
  if (error) throw new Error("Akun belum dapat dimuat.");
  if (!data) return null;
  return accountSchema.parse(data);
}
