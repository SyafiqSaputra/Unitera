import Link from "next/link";
import { AccessShell } from "@/components/layout/access-shell";
import { EnrollmentSteps } from "@/components/forms/enrollment-steps";
import { ActionForm } from "@/components/forms/action-form";
import { resendVerification } from "@/features/identity/actions";

export const metadata = { title: "Verifikasi email" };

export default function VerifyEmailPage() {
  return (
    <AccessShell title="Verifikasi email">
      <EnrollmentSteps current={2} />
      <p>Gunakan tautan verifikasi di email. Jika tautan telah kedaluwarsa, minta tautan baru.</p>
      <ActionForm action={resendVerification} label="Kirim ulang verifikasi">
        <label>Email <input name="email" type="email" autoComplete="email" required /></label>
      </ActionForm>
      <Link href="/login">Kembali ke login</Link>
    </AccessShell>
  );
}
