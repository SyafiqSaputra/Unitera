import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { AdminOperations, OpsStatus } from "@/components/layout/operations";
import { ActionForm } from "@/components/forms/action-form";
import { eventTime } from "@/features/events/events";
import { getAccount } from "@/features/identity/account";
import { releaseSchedule } from "@/features/scheduling/actions";
import { getSchedulePlanning } from "@/features/scheduling/planning";
import { MissionEditor, ScheduleEditor } from "./editors";

export const metadata = { title: "Misi dan jadwal" };

export default async function SchedulePage({ params }: PageProps<"/admin/events/[eventId]/schedule">) {
  const { eventId } = await params;
  if (!z.uuid().safeParse(eventId).success) notFound();
  const account = await getAccount();
  if (!account) redirect("/login");
  const base = "/admin/events/" + eventId + "/schedule";
  const result = await getSchedulePlanning(eventId);
  if (!result.ok) {
    if (result.status === 403 || result.status === 404) notFound();
    return <AdminOperations title="Misi dan jadwal"><p role="alert">{result.message}</p><Link href={base}>Coba lagi</Link></AdminOperations>;
  }
  const plan = result.data;
  const canEdit = ["DRAFT", "PUBLISHED"].includes(plan.eventStatus);
  const canSchedule = canEdit && plan.missions.length === 4 && plan.teams.length > 0;

  return <AdminOperations title="Misi dan jadwal" description={plan.eventName} eventId={eventId} active={base}>
    <p>{plan.eventName} · {eventTime(plan.startsAt, plan.timeZone)} sampai {eventTime(plan.endsAt, plan.timeZone)} ({plan.timeZone})</p>
    <details className="workflow-card">
      <summary>Konfigurasi empat misi</summary>
      {canEdit ? <MissionEditor key={plan.version} eventId={eventId} plan={plan} />
        : <ul>{plan.missions.map(({ code, name, zone }) => <li key={code}>{name} · {zone}</li>)}</ul>}
    </details>
    <section className="workflow-card ops-context">
      <div className="ops-cluster"><h2>Jadwal rotasi</h2>
        <OpsStatus tone={plan.publishedRevision === null ? "info" : "success"}>
          {plan.publishedRevision === null ? "Belum terbit" : "Revisi tayang " + plan.publishedRevision}
        </OpsStatus>
      </div>
      {plan.draftRevision !== null && <p>Draf revisi {plan.draftRevision} · {plan.sessions.length} sesi.</p>}
      {!canSchedule && canEdit && <p>Simpan empat misi dan publikasikan susunan tim untuk mulai mengatur jadwal.</p>}
      {canSchedule && <ScheduleEditor key={plan.version + ":" + plan.teamVersion} eventId={eventId} plan={plan} />}
    </section>
    {canSchedule && plan.draftRevision !== null && <section className="workflow-card">
      <h2>Publikasi jadwal</h2>
      <ActionForm action={releaseSchedule} label="Publikasikan jadwal">
        <input type="hidden" name="eventId" value={eventId} />
        <input type="hidden" name="version" value={plan.version} />
        <input type="hidden" name="teamVersion" value={plan.teamVersion} />
      </ActionForm>
    </section>}
  </AdminOperations>;
}
