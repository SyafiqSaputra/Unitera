import Link from "next/link";
import { notFound } from "next/navigation";
import { CampaignFrame, EventMasthead, eventPath } from "@/components/campaign/campaign";
import { campaignMetadata } from "@/components/campaign/metadata";
import { getPublicEvent } from "@/features/events/events";

export async function generateMetadata({ params }: PageProps<"/event/[slug]/leaderboard">) {
  const event = await getPublicEvent((await params).slug);
  if (!event) notFound();
  return campaignMetadata(eventPath(event) + "/leaderboard", "Hasil acara", "Status publikasi hasil UNITERA.");
}

export default async function ResultPage({ params }: PageProps<"/event/[slug]/leaderboard">) {
  const event = await getPublicEvent((await params).slug);
  if (!event) notFound();
  return <CampaignFrame event={event}>
    <EventMasthead event={event} title="Hasil acara"><p>{event.name}</p></EventMasthead>
    <section className="v4-wrap campaign-section campaign-two-columns">
      <h2>Hasil belum tersedia</h2>
      <div><p>Halaman ini akan memuat hasil yang diumumkan oleh panitia.</p>
        <Link className="campaign-link" href={eventPath(event)}>Kembali ke detail acara <span aria-hidden="true">↗</span></Link>
      </div>
    </section>
  </CampaignFrame>;
}
