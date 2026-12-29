import { notFound, redirect } from "next/navigation";
import { Operations } from "@/components/layout/operations";
import { ScheduleSlots } from "@/components/layout/schedule-slots";
import { getAccount } from "@/features/identity/account";
import { getPublishedSchedule } from "@/features/scheduling/planning";

export const metadata = { title: "Penugasan juri" };

export default async function JudgePage() {
  const account = await getAccount();
  if (!account) redirect("/login");
  const roles = account.roles.filter(({ role }) => role === "MISSION_JUDGE");
  if (!roles.length) notFound();
  const schedules = await Promise.all(roles.map(({ eventId }) => getPublishedSchedule(eventId, "judge")));
  return <Operations title="Penugasan juri" desk="Meja juri" accountHref="/participant">
    {schedules.every((item) => item === null) && <section className="workflow-card">
      <h2>Belum ada penugasan</h2><p>Periksa kembali setelah panitia menerbitkan jadwal untuk acara yang kamu juri.</p>
    </section>}
    {schedules.map((schedule, index) => schedule && <ScheduleSlots key={roles[index].eventId} schedule={schedule} title={schedule.name} />)}
  </Operations>;
}
