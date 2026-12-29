import { ActionForm } from "@/components/forms/action-form";
import Link from "next/link";
import { AccessShell } from "@/components/layout/access-shell";
import { requestRecovery } from "@/features/identity/actions";

export const metadata = { title: "Lupa kata sandi" };

export default function ForgotPasswordPage() {
  return (
    <AccessShell title="Pulihkan akun">
      <p>Masukkan email yang kamu pakai untuk mendaftar.</p>
      <ActionForm action={requestRecovery} label="Kirim tautan pemulihan">
        <label>Email <input name="email" type="email" autoComplete="email" required /></label>
      </ActionForm>
      <Link href="/login">Kembali ke login</Link>
    </AccessShell>
  );
}
