import Link from "next/link";
import { MissionSymbol, missionIdentity } from "@/components/brand/union-mark";
import { ParticipantHeading } from "@/components/layout/participant-content";
import { getPublicEvent } from "@/features/events/events";
import { getPublishedSchedule } from "@/features/scheduling/planning";

export const metadata = { title: "Misi peserta" };

export default async function MissionsPage() {
  const event = await getPublicEvent();
  const schedule = event && await getPublishedSchedule(event.id, "participant");
  return <>
    <ParticipantHeading title="Misi tim" />
    <ul className="participant-missions">{missionIdentity.map(({ key, name, line }) => {
      const slot = schedule?.slots.find(({ mission }) => mission === name);
      return <li className="participant-panel" key={key} data-mission={key}>
        <div className="participant-mission-icon"><MissionSymbol mission={key} /></div>
        <h2>{name}</h2><p>{line}</p>
        {slot && <p>{slot.zone}</p>}
      </li>;
    })}</ul>
    <Link href="/participant/schedule">Buka jadwal tim</Link>
  </>;
}
