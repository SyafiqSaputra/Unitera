import { OpsStatus } from "@/components/layout/operations";
import { eventTime } from "@/features/events/events";
import type { PublishedSchedule } from "@/features/scheduling/contract";
import { getNextScheduleIndex } from "@/features/scheduling/planning";

export function ScheduleSlots({ schedule, title = "Jadwal misi", highlightNext = true }: {
  schedule: PublishedSchedule; title?: string; highlightNext?: boolean;
}) {
  const next = highlightNext ? getNextScheduleIndex(schedule.slots) : -1;
  const day = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: schedule.timeZone });
  const clock = new Intl.DateTimeFormat("id-ID", { timeStyle: "short", timeZone: schedule.timeZone });
  return <section>
    <h2>{title}</h2>
    <p>Zona waktu {schedule.timeZone}{schedule.revised ? " · Jadwal diperbarui" : ""}</p>
    {!schedule.slots.length ? <p>Belum ada sesi yang ditugaskan.</p> : (
      <ul className="ops-sessions mt-3">
        {schedule.slots.map((slot, index) => {
          const end = new Date(slot.endsAt);
          const sameDay = day.format(new Date(slot.startsAt)) === day.format(end);
          return <li className="workflow-card" data-mission={slot.mission} key={slot.startsAt + slot.mission + index}>
            <div className="ops-cluster"><h3>{slot.mission}</h3>{next === index && <OpsStatus>Agenda terdekat</OpsStatus>}</div>
            <p>{slot.zone}{slot.team ? " · " + slot.team : ""}</p>
            <p><time dateTime={slot.startsAt}>{eventTime(slot.startsAt, schedule.timeZone)}</time>
              {" – "}<time dateTime={slot.endsAt}>{sameDay ? clock.format(end) : eventTime(slot.endsAt, schedule.timeZone)}</time></p>
          </li>;
        })}
      </ul>
    )}
  </section>;
}
