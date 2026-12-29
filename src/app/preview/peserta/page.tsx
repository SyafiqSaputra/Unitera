import Link from "next/link";
import { notFound } from "next/navigation";
import { BrandLockup } from "@/components/brand/union-mark";
import { DigitalPass } from "@/components/layout/digital-pass";
import { ParticipantHeading, RegistrationStatus } from "@/components/layout/participant-content";
import { isDesignPreviewEnabled } from "@/lib/design-preview";
import "@/design/unitera-v4.css";
import "@/design/participant.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pratinjau portal peserta", robots: { index: false, follow: false } };

export default function ParticipantPreview() {
  if (!isDesignPreviewEnabled()) notFound();
  return <div className="v4-proof participant-shell">
    <a className="skip-link" href="#participant-preview-main">Lewati ke konten</a>
    <header className="participant-header" data-surface="dark"><div className="participant-wrap">
      <Link href="/" aria-label="UNITERA, beranda"><BrandLockup /></Link><Link href="/login">Masuk</Link>
    </div></header>
    <main id="participant-preview-main" tabIndex={-1} className="participant-wrap participant-content">
      <ParticipantHeading title="Tiket dan agenda"><p>Pratinjau desain dengan data sintetis</p></ParticipantHeading>
      <div className="participant-overview">
        <DigitalPass eventName="UNITERA Simulasi" name="Peserta Contoh" department="Operasional" ticketNo="DEMO–0001" />
        <section className="participant-side" aria-labelledby="preview-status">
          <h2 id="preview-status">Status pendaftaran</h2>
          <div className="participant-panel"><RegistrationStatus value="PENDING" /></div>
          <div className="participant-panel"><RegistrationStatus value="WAITLISTED" /></div>
        </section>
      </div>
    </main>
  </div>;
}
