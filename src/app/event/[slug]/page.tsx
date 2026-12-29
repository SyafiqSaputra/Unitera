import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CampaignCTA, CampaignFrame, EventFacts, EventMasthead, eventPath, PublicAgenda,
} from "@/components/campaign/campaign";
import { campaignMetadata } from "@/components/campaign/metadata";
import { getPublicEvent } from "@/features/events/events";
import { campaignAction } from "@/features/events/public-presentation";
import { getPublishedSchedule } from "@/features/scheduling/planning";

export async function generateMetadata({ params }: PageProps<"/event/[slug]">) {
  const event = await getPublicEvent((await params).slug);
  if (!event) notFound();
  return campaignMetadata(eventPath(event), event.name, "Informasi, ketentuan, dan jadwal publik acara UNITERA.");
}

export default async function EventPage({ params }: PageProps<"/event/[slug]">) {
  const event = await getPublicEvent((await params).slug);
  if (!event) notFound();
  const schedule = await getPublishedSchedule(event.id, "public");
  const action = campaignAction(event, true);

  return <CampaignFrame event={event}>
    <EventMasthead event={event} title={event.name}>
      <p>{event.description}</p>
      <div className="campaign-actions"><CampaignCTA action={action} /></div>
    </EventMasthead>
    <section className="v4-wrap campaign-section campaign-two-columns" id="informasi">
      <div><h2>Informasi acara</h2><p className="campaign-note">{action.status}</p></div>
      <EventFacts event={event} />
    </section>
    <section className="v4-wrap campaign-section campaign-two-columns campaign-rule" id="ketentuan">
      <h2>Ketentuan acara</h2><p className="campaign-terms">{event.terms}</p>
    </section>
    <section className="v4-wrap campaign-section campaign-two-columns campaign-rule">
      <div><h2>Jadwal misi</h2><Link className="campaign-link" href={eventPath(event) + "/schedule"}>Buka agenda <span aria-hidden="true">↗</span></Link></div>
      <PublicAgenda schedule={schedule} />
    </section>
  </CampaignFrame>;
}
