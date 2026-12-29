"use server";

import { createClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { describeDatabaseError } from "@/features/shared/database-error";
import type { FormState } from "@/features/shared/form-state";
import { authLink } from "./links";

export async function inviteStaff(_previous: FormState, form: FormData): Promise<FormState> {
  const details = z.object({
    eventId: z.uuid(), email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
    role: z.enum(["REGISTRATION_STAFF", "MISSION_JUDGE"]), key: z.uuid(),
  }).safeParse(Object.fromEntries(form));
  if (!details.success) return { error: "Isi email dan peran staf yang valid." };
  const { eventId, email, role, key } = details.data;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!secret) return { error: "Layanan undangan belum dikonfigurasi." };

  const client = await createSupabaseServerClient();
  const pending = await client.rpc("begin_staff_invite", {
    p_event_id: eventId, p_email: email, p_role: role, p_key: key,
  });
  if (pending.error) return { error: describeDatabaseError(pending.error).message };
  const invitation = z.object({ id: z.uuid(), send: z.boolean() }).parse(pending.data);
  if (!invitation.send) return { message: "Undangan atau akses staf sudah tercatat." };

  const { url } = getSupabaseConfig();
  const provisioner = createClient(url, secret, { auth: { autoRefreshToken: false, persistSession: false } });
  const { error: deliveryError } = await provisioner.auth.admin.inviteUserByEmail(email, {
    redirectTo: authLink("/auth/confirm").href,
  });
  const existingAccount = deliveryError?.code === "email_exists" || deliveryError?.code === "user_already_exists";
  const { data, error } = await client.rpc("finish_staff_invite", {
    p_event_id: eventId, p_invite_id: invitation.id, p_key: key, p_sent: !deliveryError || existingAccount,
  });
  revalidatePath("/admin");
  if (error || !data) return { error: "Status undangan belum dapat dipastikan. Muat ulang sebelum mencoba lagi." };
  if (existingAccount) return { message: "Undangan ditambahkan ke portal akun yang sudah ada." };
  if (deliveryError) return { error: "Email undangan belum berhasil dikirim. Coba lagi." };
  return { message: "Undangan dikirim. Akses berlaku setelah akun diverifikasi dan undangan diterima." };
}

export async function acceptInvitations(): Promise<FormState> {
  const client = await createSupabaseServerClient();
  const { data, error } = await client.rpc("accept_staff_invites");
  if (error) return { error: describeDatabaseError(error).message };
  revalidatePath("/participant");
  return { message: data ? "Akses staf berhasil diaktifkan." : "Tidak ada undangan aktif untuk akun ini." };
}

export async function revokeStaff(_previous: FormState, form: FormData): Promise<FormState> {
  const details = z.object({ eventId: z.uuid(), invitationId: z.uuid() }).safeParse(Object.fromEntries(form));
  if (!details.success) return { error: "Pilih undangan staf yang valid." };
  const client = await createSupabaseServerClient();
  const { error } = await client.rpc("revoke_staff_invite", {
    p_event_id: details.data.eventId, p_invite_id: details.data.invitationId,
  });
  if (error) return { error: describeDatabaseError(error).message };
  revalidatePath("/admin");
  return { message: "Akses staf dicabut." };
}
