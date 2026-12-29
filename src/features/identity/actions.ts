"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/features/shared/form-state";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { accountSchema, getOperationalAreas } from "./account";
import { authLink, passwordFlowCookie } from "./links";

const emailSchema = z.string().trim().toLowerCase().max(254).pipe(z.email());
const passwordSchema = z.string().min(8, "Kata sandi minimal 8 karakter.").max(72);

function allowedEmail(email: string) {
  const domains = process.env.UNITERA_EMAIL_DOMAINS?.split(",").map((value) => value.trim().toLowerCase()).filter(Boolean);
  return !domains?.length || domains.includes(email.split("@").at(-1) ?? "");
}

export async function signUp(_previous: FormState, form: FormData): Promise<FormState> {
  const email = emailSchema.safeParse(form.get("email"));
  const password = passwordSchema.safeParse(form.get("password"));
  if (!email.success || !allowedEmail(email.data)) return { error: "Gunakan alamat email yang diizinkan." };
  if (!password.success) return { error: password.error.issues[0]?.message };
  if (password.data !== form.get("confirmation")) return { error: "Konfirmasi kata sandi belum cocok." };

  const client = await createSupabaseServerClient();
  const { error } = await client.auth.signUp({
    email: email.data,
    password: password.data,
    options: { emailRedirectTo: authLink("/auth/callback").href },
  });
  if (error) return { error: "Permintaan akun belum berhasil. Coba lagi beberapa saat." };
  return { message: "Periksa email untuk melanjutkan verifikasi, lalu kembali ke portal." };
}

export async function signIn(_previous: FormState, form: FormData): Promise<FormState> {
  const email = emailSchema.safeParse(form.get("email"));
  const password = z.string().min(1).max(72).safeParse(form.get("password"));
  if (!email.success || !password.success) return { error: "Lengkapi email dan kata sandi." };

  const client = await createSupabaseServerClient();
  const { error } = await client.auth.signInWithPassword({ email: email.data, password: password.data });
  if (error) return { error: "Login belum berhasil. Periksa kredensial dan verifikasi email." };
  const { data, error: accountError } = await client.rpc("get_my_account");
  const account = accountSchema.safeParse(data);
  if (accountError || !account.success) {
    await client.auth.signOut({ scope: "local" });
    return { error: "Akses akun belum tersedia." };
  }
  const areas = getOperationalAreas(account.data);
  if (areas.length === 1 && !account.data.pendingStaffInvite) redirect(areas[0].href);
  redirect("/participant");
}

export async function signOut() {
  const client = await createSupabaseServerClient();
  await client.auth.signOut({ scope: "local" });
  (await cookies()).delete(passwordFlowCookie);
  redirect("/");
}

export async function requestRecovery(_previous: FormState, form: FormData): Promise<FormState> {
  const email = emailSchema.safeParse(form.get("email"));
  if (!email.success) return { error: "Masukkan email yang valid." };

  const client = await createSupabaseServerClient();
  await client.auth.resetPasswordForEmail(email.data, { redirectTo: authLink("/auth/callback", "recovery").href });
  return { message: "Jika email terdaftar, Anda akan menerima tautan pemulihan." };
}

export async function confirmEmail(_previous: FormState, form: FormData): Promise<FormState> {
  const token = z.string().regex(/^[A-Za-z0-9_-]{16,256}$/).safeParse(form.get("token"));
  const type = z.enum(["email", "signup", "recovery", "invite", "email_change"]).safeParse(form.get("type"));
  const client = await createSupabaseServerClient();
  if (!type.success) return { error: "Tautan tidak lengkap atau sudah kedaluwarsa." };
  const accessToken = z.string().min(32).max(8192).safeParse(form.get("accessToken"));
  const refreshToken = z.string().min(8).max(2048).safeParse(form.get("refreshToken"));
  const result = token.success
    ? await client.auth.verifyOtp({ token_hash: token.data, type: type.data })
    : type.data === "invite" && accessToken.success && refreshToken.success
      ? await client.auth.setSession({ access_token: accessToken.data, refresh_token: refreshToken.data })
      : null;
  if (!result) return { error: "Tautan tidak lengkap atau sudah kedaluwarsa." };
  const { data, error } = result;
  if (error || !data.user?.email_confirmed_at) return { error: "Tautan sudah tidak berlaku. Minta tautan baru." };

  if (type.data === "recovery" || type.data === "invite") {
    (await cookies()).set(passwordFlowCookie, data.user.id, {
      httpOnly: true, sameSite: "lax", secure: authLink("/auth/confirm").protocol === "https:",
      maxAge: 600, path: "/",
    });
    redirect("/reset-password");
  }
  redirect("/participant");
}

export async function completePassword(_previous: FormState, form: FormData): Promise<FormState> {
  const password = passwordSchema.safeParse(form.get("password"));
  if (!password.success) return { error: password.error.issues[0]?.message };
  if (password.data !== form.get("confirmation")) return { error: "Konfirmasi kata sandi belum cocok." };

  const client = await createSupabaseServerClient();
  const store = await cookies();
  const { data: { user } } = await client.auth.getUser();
  if (!user || store.get(passwordFlowCookie)?.value !== user.id) {
    return { error: "Sesi penggantian kata sandi tidak aktif. Gunakan tautan pemulihan baru." };
  }
  const { error } = await client.auth.updateUser({ password: password.data });
  if (error) return { error: "Kata sandi belum dapat diperbarui." };
  store.delete(passwordFlowCookie);
  redirect("/participant");
}

export async function requestEmailChange(_previous: FormState, form: FormData): Promise<FormState> {
  const email = emailSchema.safeParse(form.get("email"));
  if (!email.success || !allowedEmail(email.data)) return { error: "Gunakan alamat email yang diizinkan." };
  const client = await createSupabaseServerClient();
  const { data, error: accountError } = await client.rpc("get_my_account");
  if (accountError || !data) return { error: "Login kembali sebelum mengubah email." };
  const { error } = await client.auth.updateUser({ email: email.data }, { emailRedirectTo: authLink("/auth/callback").href });
  if (error) return { error: "Permintaan perubahan email belum berhasil." };
  return { message: "Ikuti instruksi verifikasi yang dikirim melalui email." };
}

export async function resendVerification(_previous: FormState, form: FormData): Promise<FormState> {
  const email = emailSchema.safeParse(form.get("email"));
  if (!email.success) return { error: "Masukkan email yang valid." };
  const client = await createSupabaseServerClient();
  await client.auth.resend({ type: "signup", email: email.data, options: { emailRedirectTo: authLink("/auth/callback").href } });
  return { message: "Jika akun masih perlu diverifikasi, periksa email untuk tautan baru." };
}
