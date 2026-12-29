import { notFound } from "next/navigation";
import { CampaignFrame, EventMasthead, eventPath, PublicAgenda } from "@/components/campaign/campaign";
import { campaignMetadata } from "@/components/campaign/metadata";
import { getPublicEvent } from "@/features/events/events";
import { getPublishedSchedule } from "@/features/scheduling/planning";

export async function generateMetadata({ params }: PageProps<"/event/[slug]/schedule">) {
  const event = await getPublicEvent((await params).slug);
  if (!event) notFound();
  return campaignMetadata(eventPath(event) + "/schedule", "Agenda acara", "Jadwal misi dan arena yang diumumkan untuk UNITERA.");
}

export default async function SchedulePage({ params }: PageProps<"/event/[slug]/schedule">) {
  const event = await getPublicEvent((await params).slug);
  if (!event) notFound();
  const schedule = await getPublishedSchedule(event.id, "public");
  return <CampaignFrame event={event}>
    <EventMasthead event={event} title="Agenda acara"><p>{event.name}</p></EventMasthead>
    <section className="v4-wrap campaign-section campaign-two-columns">
      <h2>Jadwal misi</h2><PublicAgenda schedule={schedule} />
    </section>
  </CampaignFrame>;
}
