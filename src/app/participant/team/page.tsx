import { redirect } from "next/navigation";
import { ParticipantEmpty, ParticipantHeading } from "@/components/layout/participant-content";
import { UnionMark } from "@/components/brand/union-mark";
import { getAccount } from "@/features/identity/account";
import { getPublicEvent } from "@/features/events/events";
import { getMyTeam } from "@/features/teams/teams";

export const metadata = { title: "Tim saya" };

export default async function MyTeamPage() {
  if (!await getAccount()) redirect("/login");
  const event = await getPublicEvent();
  const team = event && await getMyTeam(event.id);
  return <>
    <ParticipantHeading title="Tim saya" />
    {team && !team.needsReview ? <section className="participant-panel team-roster">
      <header data-surface="dark"><UnionMark colored /><h2>{team.name}</h2><p>{team.members.length} anggota</p></header>
      <ul>{team.members.map(({ name, department, captain }, index) => (
        <li key={name + index}><strong>{name}</strong><span>{department}</span>{captain && <em>Ketua tim</em>}</li>
      ))}</ul>
    </section> : <ParticipantEmpty title={team?.needsReview ? "Susunan tim sedang ditinjau" : "Tim belum tersedia"}>
      <p>Susunan ini muncul setelah panitia mengumumkannya.</p>
    </ParticipantEmpty>}
  </>;
}
