import Link from "next/link";
import { redirect } from "next/navigation";
import { UnionMark } from "@/components/brand/union-mark";
import { ParticipantHeading, RegistrationStatus } from "@/components/layout/participant-content";
import { buttonVariants } from "@/components/ui/button";
import { eventTime, getPublicEvent } from "@/features/events/events";
import { getAccount, getOperationalAreas } from "@/features/identity/account";
import { getRegistration } from "@/features/registrations/registration";
import { getNextScheduleIndex, getPublishedSchedule } from "@/features/scheduling/planning";
import { getMyTeam } from "@/features/teams/teams";

export default async function ParticipantPage() {
  const [account, event] = await Promise.all([getAccount(), getPublicEvent()]);
  if (!account) redirect("/login");
  const areas = getOperationalAreas(account);
  const registration = event && await getRegistration(event.id);
  const approved = registration?.status === "APPROVED";
  const [team, schedule] = approved && event ? await Promise.all([
    getMyTeam(event.id), getPublishedSchedule(event.id, "participant"),
  ]) : [null, null];
  const next = schedule?.slots[getNextScheduleIndex(schedule.slots)];

  return <>
    <ParticipantHeading title={registration ? "Halo, " + registration.name : "Portal peserta"}>
      {event && <p>{event.name}</p>}
    </ParticipantHeading>
    {(areas.length > 0 || account.pendingStaffInvite) && <section className="participant-panel" aria-labelledby="participant-workspaces">
      <h2 id="participant-workspaces">Akses operasional</h2>
      <nav className="participant-resources" aria-label="Akses operasional">
        {areas.map(({ href, label }) => <Link key={href} href={href} className={buttonVariants()}>{label}</Link>)}
        {account.pendingStaffInvite && <Link href="/participant/profile">Lihat undangan staf</Link>}
      </nav>
    </section>}
    <div className="participant-overview">
      <section className="participant-pass-callout" data-surface="dark">
        <UnionMark colored />
        <h2>{approved ? "Tiket UNITERA" : "Pendaftaran"}</h2>
        {registration ? <>
          <RegistrationStatus value={registration.status} />
          <p className="participant-number">{registration.registrationNo}</p>
          <Link href={approved ? "/participant/ticket" : "/participant/registration"} className={buttonVariants()}>
            {approved ? "Buka tiket QR" : "Lihat pendaftaran"}
          </Link>
          {approved && <Link href="/participant/registration" className="participant-secondary">Detail pendaftaran</Link>}
        </> : event?.registrationOpen ? <>
          <p>Lengkapi data peserta untuk mengajukan pendaftaran.</p>
          <Link href="/register" className={buttonVariants()}>Lanjutkan pendaftaran</Link>
        </> : <p>Pendaftaran belum dibuka atau sudah ditutup.</p>}
      </section>
      {approved && <div className="participant-side">
        <section className="participant-panel">
          <h2>Tim kamu</h2>
          <p>{team && !team.needsReview ? team.name : team?.needsReview ? "Susunan sedang ditinjau panitia." : "Tim belum diumumkan."}</p>
          <Link href="/participant/team">Lihat tim</Link>
        </section>
        <section className="participant-panel">
          <h2>{next ? "Sesi berikutnya" : "Agenda tim"}</h2>
          {next && schedule ? <>
            <p><strong>{next.mission}</strong> · {next.zone}</p>
            <time dateTime={next.startsAt}>{eventTime(next.startsAt, schedule.timeZone)}</time>
          </> : <p>{schedule?.slots.length ? "Lihat kembali jadwal tim." : "Jadwal belum diumumkan."}</p>}
          <Link href="/participant/schedule">Buka jadwal</Link>
        </section>
      </div>}
    </div>
    <nav className="participant-resources" aria-label="Informasi peserta">
      <Link href="/participant/missions">Misi</Link><Link href="/participant/leaderboard">Hasil</Link><Link href="/participant/announcements">Pengumuman</Link>
    </nav>
  </>;
}
