import { notFound } from "next/navigation";
import { CampaignFrame, EventMasthead, eventPath, MissionChapters } from "@/components/campaign/campaign";
import { campaignMetadata } from "@/components/campaign/metadata";
import { getPublicEvent } from "@/features/events/events";

export async function generateMetadata({ params }: PageProps<"/event/[slug]/missions">) {
  const event = await getPublicEvent((await params).slug);
  if (!event) notFound();
  return campaignMetadata(eventPath(event) + "/missions", "Empat misi", "Kenali empat tantangan kolaboratif UNITERA.");
}

export default async function MissionsPage({ params }: PageProps<"/event/[slug]/missions">) {
  const event = await getPublicEvent((await params).slug);
  if (!event) notFound();
  return <CampaignFrame event={event}>
    <EventMasthead event={event} title="Empat misi"><p>{event.name}</p></EventMasthead>
    <section className="campaign-dark-section campaign-mission-page" data-surface="dark">
      <div className="v4-wrap campaign-section">
        <h2>Kenali tantangannya</h2>
        <MissionChapters />
      </div>
    </section>
  </CampaignFrame>;
}
