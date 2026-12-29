import { redirect } from "next/navigation";
import { ParticipantEmpty, ParticipantHeading } from "@/components/layout/participant-content";
import { getAccount } from "@/features/identity/account";
import { eventTime, getPublicEvent } from "@/features/events/events";
import { getNextScheduleIndex, getPublishedSchedule } from "@/features/scheduling/planning";
import { MissionSymbol, missionIdentity } from "@/components/brand/union-mark";

export const metadata = { title: "Jadwal saya" };

export default async function MySchedulePage() {
  if (!await getAccount()) redirect("/login");
  const event = await getPublicEvent();
  const schedule = event && await getPublishedSchedule(event.id, "participant");
  const next = schedule ? getNextScheduleIndex(schedule.slots) : -1;
  return <>
    <ParticipantHeading title="Jadwal saya">{schedule && <p>{schedule.timeZone}{schedule.revised ? " · Jadwal diperbarui" : ""}</p>}</ParticipantHeading>
    {schedule?.slots.length ? <ol className="participant-agenda">{schedule.slots.map((slot, index) => {
      const mission = missionIdentity.find(({ name }) => name === slot.mission);
      return <li key={slot.startsAt + slot.mission} data-mission={mission?.key} data-next={index === next ? "" : undefined}>
        {mission && <div className="participant-mission-icon"><MissionSymbol mission={mission.key} /></div>}
        <div>
          {index === next && <small>Sesi berikutnya</small>}
          <h2>{slot.mission}</h2><p>{slot.zone}</p>
          <time dateTime={slot.startsAt}>{eventTime(slot.startsAt, schedule.timeZone)}</time>
          {" – "}<time dateTime={slot.endsAt}>{eventTime(slot.endsAt, schedule.timeZone)}</time>
        </div>
      </li>;
    })}</ol> : <ParticipantEmpty title="Jadwal belum diumumkan"><p>Sesi tim akan muncul setelah jadwal terbit.</p></ParticipantEmpty>}
  </>;
}
