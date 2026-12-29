import { ActionForm } from "@/components/forms/action-form";
import { AccessShell } from "@/components/layout/access-shell";
import { PasswordField } from "@/components/forms/password-field";
import { completePassword } from "@/features/identity/actions";

export const metadata = { title: "Atur ulang kata sandi" };

export default function ResetPasswordPage() {
  return (
    <AccessShell title="Atur kata sandi">
      <ActionForm action={completePassword} label="Simpan kata sandi">
        <PasswordField label="Kata sandi baru" autoComplete="new-password" minLength={8} />
        <PasswordField label="Ulangi kata sandi" name="confirmation" autoComplete="new-password" minLength={8} />
      </ActionForm>
    </AccessShell>
  );
}
