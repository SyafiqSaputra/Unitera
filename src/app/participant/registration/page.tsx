import Link from "next/link";
import { ParticipantEmpty, ParticipantHeading, RegistrationStatus } from "@/components/layout/participant-content";
import { getPublicEvent } from "@/features/events/events";
import { getRegistration } from "@/features/registrations/registration";

export const metadata = { title: "Pendaftaran saya" };

export default async function RegistrationPage() {
  const event = await getPublicEvent();
  const registration = event && await getRegistration(event.id);
  return <>
    <ParticipantHeading title="Pendaftaran saya" />
    {event && registration ? <section className="participant-panel participant-narrow">
      <h2>{event.name}</h2>
      <RegistrationStatus value={registration.status} />
      <dl className="participant-facts">
        <div><dt>Nomor pendaftaran</dt><dd className="participant-number">{registration.registrationNo}</dd></div>
        <div><dt>Nama</dt><dd>{registration.name}</dd></div>
        <div><dt>Nomor pekerja</dt><dd>{registration.employeeId}</dd></div>
        <div><dt>Departemen</dt><dd>{registration.department}</dd></div>
        {registration.reason && registration.status === "REJECTED" && <div><dt>Alasan</dt><dd>{registration.reason}</dd></div>}
      </dl>
      <Link href="/participant/profile">Perbarui kontak di profil</Link>
    </section> : <ParticipantEmpty title="Belum ada pendaftaran">
      {event?.registrationOpen ? <Link href="/register">Lanjutkan pendaftaran</Link> : <p>Pendaftaran sedang tidak dibuka.</p>}
    </ParticipantEmpty>}
  </>;
}
