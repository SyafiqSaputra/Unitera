import { AccessShell } from "@/components/layout/access-shell";
import { TokenConfirmation } from "./token-confirmation";

export const metadata = { title: "Konfirmasi email" };

export default function ConfirmPage() {
  return <AccessShell title="Konfirmasi akun"><TokenConfirmation /></AccessShell>;
}
