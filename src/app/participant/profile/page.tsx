import { redirect } from "next/navigation";
import { ActionForm } from "@/components/forms/action-form";
import { ParticipantHeading } from "@/components/layout/participant-content";
import { buttonVariants } from "@/components/ui/button";
import { getPublicEvent } from "@/features/events/events";
import { getAccount } from "@/features/identity/account";
import { requestEmailChange, signOut } from "@/features/identity/actions";
import { acceptInvitations } from "@/features/identity/staff-actions";
import { updateContact } from "@/features/registrations/actions";
import { getRegistration } from "@/features/registrations/registration";

export const metadata = { title: "Profil peserta" };

export default async function ProfilePage() {
  const [account, event] = await Promise.all([getAccount(), getPublicEvent()]);
  if (!account) redirect("/login");
  const application = event && await getRegistration(event.id);
  return <>
    <ParticipantHeading title="Profil" />
    <section className="participant-panel participant-narrow">
      <h2>Akun</h2><p>{account.email}</p>
      <details>
        <summary>Ganti email akun</summary>
        <ActionForm action={requestEmailChange} label="Kirim verifikasi">
          <label>Email baru <input name="email" type="email" autoComplete="email" required /></label>
        </ActionForm>
      </details>
      <form action={signOut}><button className={buttonVariants({ variant: "outline" })}>Keluar</button></form>
    </section>
    {event && application && <section className="participant-panel participant-narrow">
      <h2>Kontak peserta</h2>
      <ActionForm action={updateContact} label="Simpan kontak">
        <input type="hidden" name="eventId" value={event.id} />
        <input type="hidden" name="version" value={application.version} />
        <label>WhatsApp <input name="phone" type="tel" autoComplete="tel" defaultValue={application.phone} required maxLength={40} /></label>
        <label>Area kerja <input name="workArea" defaultValue={application.workArea ?? ""} maxLength={160} /></label>
      </ActionForm>
    </section>}
    {account.pendingStaffInvite && <section className="participant-panel participant-narrow">
      <h2>Undangan staf acara</h2><ActionForm action={acceptInvitations} label="Terima undangan" />
    </section>}
    {account.roles.length > 0 && <section className="participant-panel participant-narrow">
      <h2>Akses acara</h2>
      <ul>{account.roles.map(({ eventId, role }) => <li key={eventId + role}>{{
        EVENT_ADMIN: "Admin acara", MISSION_JUDGE: "Juri", REGISTRATION_STAFF: "Petugas registrasi",
      }[role]}</li>)}</ul>
    </section>}
  </>;
}
