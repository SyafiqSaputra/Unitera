import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/forms/action-form";
import { AccessShell } from "@/components/layout/access-shell";
import { EnrollmentSteps } from "@/components/forms/enrollment-steps";
import { PasswordField } from "@/components/forms/password-field";
import { getPublicEvent } from "@/features/events/events";
import { getAccount } from "@/features/identity/account";
import { signUp } from "@/features/identity/actions";
import { RegistrationForm } from "@/features/registrations/registration-form";
import { getRegistration } from "@/features/registrations/registration";

export const metadata = { title: "Pendaftaran" };

export default async function RegisterPage() {
  const event = await getPublicEvent();
  const account = await getAccount();
  if (event && account && await getRegistration(event.id)) redirect("/participant");

  return (
    <AccessShell title="Pendaftaran">
      {!event?.registrationOpen ? (
        <p>Pendaftaran belum dibuka atau sudah ditutup. <Link href="/participant">Periksa status peserta</Link>.</p>
      ) : account ? (
        <>
          <p>Email terverifikasi · {account.email}</p>
          <RegistrationForm event={event} requestKey={crypto.randomUUID()} />
        </>
      ) : (
        <>
          <EnrollmentSteps current={1} />
          <p>Buat akun dan verifikasi email untuk mengisi form {event.name}.</p>
          <ActionForm action={signUp} label="Buat akun">
            <label>Email <input name="email" type="email" autoComplete="email" required /></label>
            <PasswordField label="Kata sandi" autoComplete="new-password" minLength={8} />
            <PasswordField label="Ulangi kata sandi" name="confirmation" autoComplete="new-password" minLength={8} />
          </ActionForm>
          <nav className="access-links" aria-label="Bantuan akun">
            <Link href="/login">Sudah punya akun? Masuk</Link><Link href="/verify-email">Verifikasi email</Link>
          </nav>
        </>
      )}
    </AccessShell>
  );
}
