import { MissionDeck } from "@/components/campaign/mission-deck";
import { FestivalOpening, PlaygroundPoster, TeamPrint } from "@/components/campaign/playground";
import Link from "next/link";
import { UnionMark, UnionTracks } from "@/components/brand/union-mark";
import { CampaignCTA, CampaignFrame, EventFacts, eventPath } from "@/components/campaign/campaign";
import { CampaignMotion, PosterPause } from "@/components/campaign/campaign-motion";
import { campaignMetadata } from "@/components/campaign/metadata";
import { eventTime, getPublicEvent } from "@/features/events/events";
import { campaignAction } from "@/features/events/public-presentation";
import { isDesignPreviewEnabled, previewAreas } from "@/lib/design-preview";

export const dynamic = "force-dynamic";
export const metadata = campaignMetadata("/", "UNITERA", "Acara team-building internal yang mempertemukan karyawan lintas divisi melalui empat misi kolaboratif.");

const steps = [
  { title: "Daftar", text: "Verifikasi email, lengkapi pendaftaran individu, lalu tunggu peninjauan panitia." },
  { title: "Buka tiket", text: "Tiket QR pribadi muncul di portal setelah pendaftaran disetujui." },
  { title: "Kenali tim", text: "Lihat anggota dan jadwal tim setelah panitia mengumumkannya." },
  { title: "Hari H", text: "Tunjukkan tiket kepada petugas dan ikuti rotasi sesuai jadwal tim." },
];

const questions = [
  ["Siapa yang bisa ikut?", "UNITERA adalah acara internal bagi karyawan. Panitia meninjau kelayakan pendaftaran."],
  ["Apakah perlu punya tim saat mendaftar?", "Tidak. Daftar secara individu. Panitia membentuk tim lintas departemen."],
  ["Kapan tiket QR tersedia?", "Tiket pribadi muncul di portal setelah pendaftaran disetujui. Kamu bisa membukanya meski tim belum diumumkan."],
  ["Bagaimana jika kuota penuh?", "Jika pendaftaran masih dibuka, pengajuan tetap ditinjau. Peserta yang memenuhi syarat dapat masuk daftar tunggu. Slot diproses sesuai urutan antrean yang memenuhi syarat."],
  ["Apa yang bisa dilakukan ketika pendaftaran ditutup?", "Jika sudah mendaftar, masuk ke portal untuk melihat status dan tiket yang tersedia bagi akunmu."],
  ["Di mana jadwal ditampilkan?", "Agenda umum muncul setelah diterbitkan. Peserta melihat jadwal khusus tim di portal."],
];

export default async function Home() {
  const event = await getPublicEvent();
  const action = campaignAction(event);
  const path = event && eventPath(event);

  return <CampaignFrame event={event} poster>
    <FestivalOpening />
    <CampaignMotion />
    <section className="campaign-intro" aria-labelledby="campaign-title">
      <div className="v4-wrap campaign-poster">
        <div className="campaign-intro-copy">
          <p className="campaign-context"><UnionMark /> Team-building internal</p>
          <h1 id="campaign-title">
            <span className="campaign-title-mask"><span>Keluar dari</span></span>{" "}
            <span className="campaign-title-mask"><span>rutinitas.</span></span>{" "}
            <span className="campaign-title-mask"><span>Jadi satu tim.</span></span>
          </h1>
          <PlaygroundPoster />
          <PosterPause />
          <p className="campaign-lead">Empat tantangan. Satu pengalaman bersama.</p>
          <div className="campaign-actions">
            <CampaignCTA action={action} />
            {event && <a className="campaign-link" href="#misi">Kenali misinya <span aria-hidden="true">↓</span></a>}
          </div>
          {event && (!event.registrationOpen || event.availableSlots === 0) && <p className="campaign-note">{action.status}</p>}
        </div>
        {event && <div className="campaign-hero-facts" data-surface="dark">
          {path && <Link href={path} className="campaign-link">{event.name}</Link>}
          <time dateTime={event.startsAt}>{eventTime(event.startsAt, event.timezone)}</time><span>{event.location}</span>
        </div>}
      </div>
    </section>

    <section id="tentang" className="v4-wrap campaign-section campaign-manifesto">
      <div>
        <h2><span>Beda divisi,</span><br /><span>satu tim.</span></h2>
        <p>UNITERA mempertemukan rekan lintas divisi lewat empat misi fisik. Kamu membawa cara berpikirmu sendiri, lalu menemukan cara bekerja bersama sebagai satu tim.</p>
      </div>
      <div className="campaign-manifesto-art" aria-hidden="true"><UnionTracks /></div>
    </section>

    <section id="misi" className="campaign-dark-section" data-surface="dark">
      <div className="v4-wrap campaign-section">
        <MissionDeck path={path ? path + "/missions" : ""} />
      </div>
    </section>

    <section className="campaign-connection">
      <TeamPrint />
      <div>
        <h2>Kerja sama dimulai dari meja yang sama.</h2>
        <p>Di tiap arena, tim berbagi informasi, membagi tugas, dan menyepakati satu keputusan. Peranmu ikut menentukan cara tim menyelesaikan tantangan.</p>
      </div>
    </section>

    <section className="v4-wrap campaign-section campaign-flow" aria-labelledby="alur-title">
      <header className="campaign-section-head"><h2 id="alur-title">Dari daftar<br />sampai hari H.</h2></header>
      <div className="campaign-flow-track">
        <span className="campaign-flow-line" aria-hidden="true" />
        <ol>{steps.map(({ title, text }) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ol>
      </div>
    </section>

    <section id="agenda" className="campaign-essentials">
      <div className="v4-wrap campaign-section campaign-two-columns">
        <div><h2>Agenda acara</h2><p className="campaign-note">{action.status}</p></div>
        <div>
          {event && <EventFacts event={event} />}
          {path && <div className="campaign-actions">
            <Link className="campaign-link" href={path}>Detail acara <span aria-hidden="true">↗</span></Link>
            <Link className="campaign-link" href={path + "/schedule"}>Lihat jadwal <span aria-hidden="true">↗</span></Link>
          </div>}
        </div>
      </div>
    </section>

    <section id="faq" className="v4-wrap campaign-section campaign-two-columns">
      <h2>Pertanyaan umum</h2>
      <div className="campaign-faq">{questions.map(([question, answer]) => <details key={question}>
        <summary>{question}<span aria-hidden="true" /></summary><p>{answer}</p>
      </details>)}</div>
    </section>

    <section className="campaign-finale" data-surface="dark">
      <div className="v4-wrap campaign-section campaign-two-columns">
        <div><h2><span>Beda divisi,</span><br /><span>satu tim.</span></h2>
          <p className="campaign-note">{action.status}</p>
          <CampaignCTA action={action.href === "/#misi" ? { ...action, href: "/login", label: "Masuk ke portal" } : action} />
        </div>
        <UnionMark colored className="campaign-final-mark" />
      </div>
    </section>

    {isDesignPreviewEnabled() && <section id="pratinjau" className="v4-wrap campaign-section campaign-design-links">
      <h2>Pratinjau desain</h2>
      <ul><li><Link href="/preview/v4">Identitas V4</Link></li>
        {Object.entries(previewAreas).map(([key, area]) => <li key={key}><Link href={"/preview/" + key}>{area.name}</Link></li>)}</ul>
    </section>}
  </CampaignFrame>;
}
