import Link from "next/link";
import { ActionForm } from "@/components/forms/action-form";
import { AccessShell } from "@/components/layout/access-shell";
import { PasswordField } from "@/components/forms/password-field";
import { signIn } from "@/features/identity/actions";

export const metadata = { title: "Masuk" };

export default function LoginPage() {
  return (
    <AccessShell festival title="Masuk ke UNITERA">
      <p>Buka status pendaftaran, tiket, dan agenda tim kamu.</p>
      <ActionForm action={signIn} label="Masuk">
        <label>Email <input name="email" type="email" autoComplete="email" required /></label>
        <PasswordField label="Kata sandi" autoComplete="current-password" />
      </ActionForm>
      <nav className="access-links" aria-label="Bantuan akun">
        <Link href="/forgot-password">Lupa kata sandi</Link><Link href="/verify-email">Verifikasi email</Link><Link href="/register">Buat akun</Link>
      </nav>
    </AccessShell>
  );
}
