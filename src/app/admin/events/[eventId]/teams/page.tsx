import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { ActionForm } from "@/components/forms/action-form";
import { AdminOperations, OpsStatus } from "@/components/layout/operations";
import { getAccount } from "@/features/identity/account";
import { lockTeamPlan, publishTeamPlan } from "@/features/teams/actions";
import { getTeamPlanning } from "@/features/teams/teams";
import { RosterEditor } from "./roster-editor";

const states = { NONE: "Belum dibentuk", DRAFT: "Draf", PUBLISHED: "Terbit", LOCKED: "Terkunci" };

export const metadata = { title: "Pembentukan tim" };

export default async function TeamsPage({ params }: PageProps<"/admin/events/[eventId]/teams">) {
  if (!await getAccount()) redirect("/login");
  const { eventId } = await params;
  if (!z.uuid().safeParse(eventId).success) notFound();
  const result = await getTeamPlanning(eventId);
  if (!result.ok && [403, 404].includes(result.status)) notFound();
  const base = "/admin/events/" + eventId;
  if (!result.ok) return <AdminOperations title="Pembentukan tim"><p role="alert">{result.message}</p><Link href={base + "/teams"}>Coba lagi</Link></AdminOperations>;
  const { data } = result;

  return (
    <AdminOperations title="Pembentukan tim" description={data.eventName} eventId={eventId} active={base + "/teams"}>
      <section className="workflow-card ops-context">
        <div className="ops-cluster">
          <h2>Kesiapan roster</h2>
          <OpsStatus tone={data.state === "LOCKED" || data.state === "PUBLISHED" ? "success" : "info"}>{states[data.state]}</OpsStatus>
        </div>
        <p>{data.pool.length} peserta layak · {data.teams.length} tim</p>
        {data.stale && <p role="status">Daftar peserta layak berubah. Sesuaikan susunan sebelum melanjutkan.</p>}
        {data.state === "DRAFT" && data.registrationClosed && !data.stale && (
          <ActionForm action={publishTeamPlan} label="Publikasikan tim">
            <input type="hidden" name="eventId" value={eventId} />
            <input type="hidden" name="version" value={data.version} />
            <input type="hidden" name="poolVersion" value={data.poolVersion} />
          </ActionForm>
        )}
        {data.state === "DRAFT" && !data.registrationClosed && <p>Tutup pendaftaran sebelum menerbitkan tim.</p>}
        {data.state === "PUBLISHED" && !data.stale && (
          <ActionForm action={lockTeamPlan} label="Kunci roster">
            <input type="hidden" name="eventId" value={eventId} />
            <input type="hidden" name="version" value={data.version} />
            <label className="workflow-checkbox"><input type="checkbox" required /> Saya sudah memeriksa roster dan jadwal terbit.</label>
          </ActionForm>
        )}
      </section>
      {data.state === "LOCKED" ? (
        <ul className="review-list">
          {data.teams.map((team) => <li className="workflow-card" key={team.id}>
            <h2>{team.name} · {team.members.length}</h2>
            <ul>{team.members.map((member) => <li key={member.id}>{member.name} · {member.department}{member.captain ? " · Ketua" : ""}</li>)}</ul>
          </li>)}
        </ul>
      ) : <RosterEditor key={data.version + ":" + data.poolVersion} eventId={eventId} planning={data} initialSeed={crypto.randomUUID()} />}
    </AdminOperations>
  );
}
