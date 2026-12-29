import { MissionArt } from "./mission-art";
import { missionDetails } from "./mission-details";
import Link from "next/link";
import { BrandLockup, MissionSymbol, missionIdentity, UnionMark } from "@/components/brand/union-mark";
import { campaignAction } from "@/features/events/public-presentation";
import type { PublicEvent } from "@/features/events/events";
import { eventTime } from "@/features/events/events";
import type { PublishedSchedule } from "@/features/scheduling/contract";
import type { ReactNode } from "react";
import "@/design/unitera-v4.css";
import "@/design/campaign.css";

export function eventPath(event: PublicEvent) {
  return "/event/" + encodeURIComponent(event.slug);
}

export function CampaignFrame({ children, event, poster = false }: { children: ReactNode; event: PublicEvent | null; poster?: boolean }) {
  const path = event && eventPath(event);
  return <div className="v4-proof v4-campaign" data-poster={poster ? "" : undefined}>
    <a className="skip-link" href="#main">Lewati ke konten</a>
    <header className="campaign-nav">
      <div className="v4-wrap campaign-nav-inner">
        <Link className="campaign-brand-link" href="/" aria-label="UNITERA, beranda"><BrandLockup /></Link>
        <nav aria-label="Navigasi utama" className="campaign-links">
          {["Tentang", "Misi", "Agenda", "FAQ"].map(name => {
            const hash = "#" + name.toLowerCase();
            const label = <span className="nav-roll"><span>{name}</span><span aria-hidden="true">{name}</span></span>;
            return poster ? <a key={name} href={hash}>{label}</a> :
              <Link key={name} href={path && name === "Agenda" ? path + "/schedule" : "/" + hash}>{label}</Link>;
          })}
        </nav>
        <Link className="campaign-link campaign-login" href="/login">Masuk <span aria-hidden="true">↗</span></Link>
      </div>
    </header>
    <main id="main" tabIndex={-1}>{children}</main>
    <footer className="v4-wrap campaign-footer">
      <Link className="campaign-brand-link" href="/" aria-label="UNITERA, beranda"><BrandLockup /></Link>
      <nav aria-label="Tautan bagian bawah">
        {path && <Link className="campaign-link" href={path + "#ketentuan"}>Ketentuan acara</Link>}
        <Link className="campaign-link" href="/#faq">Pertanyaan umum</Link>
        <Link className="campaign-link" href="/login">Portal peserta</Link>
      </nav>
    </footer>
  </div>;
}

export function CampaignCTA({ action }: { action: ReturnType<typeof campaignAction> }) {
  return <Link className="campaign-cta" href={action.href}>{action.label} <span aria-hidden="true">↗</span></Link>;
}

export function MissionChapters() {
  return <div className="campaign-chapters">
    <aside className="campaign-mission-rail" aria-label="Navigasi misi">
      <nav aria-label="Daftar misi" className="campaign-mission-index">
        {missionIdentity.map(({ key, name }) => <a key={key} href={"#misi-" + key}><MissionSymbol mission={key} />{name}</a>)}
      </nav>
    </aside>
    <div className="campaign-mission-stack">
      {missionIdentity.map(({ key, name, line }) => (
        <article id={"misi-" + key} className="campaign-mission" data-mission={key} key={key}>
          <div className="campaign-mission-plate"><MissionArt mission={key} /></div>
          <div className="campaign-mission-description">
            <h3>{name}</h3><p className="campaign-mission-line">{line}</p><p>{missionDetails[key]}</p>
          </div>
        </article>
      ))}
    </div>
  </div>;
}

export function EventFacts({ event }: { event: PublicEvent }) {
  return <dl className="campaign-facts">
    <div><dt>Waktu mulai</dt><dd><time dateTime={event.startsAt}>{eventTime(event.startsAt, event.timezone)}</time><span>{event.timezone}</span></dd></div>
    <div><dt>Lokasi</dt><dd>{event.location}</dd></div>
    <div><dt>Peserta</dt><dd>Karyawan internal</dd></div>
  </dl>;
}

export function EventMasthead({ event, title, children }: { event: PublicEvent; title: string; children?: ReactNode }) {
  return <header className="campaign-masthead" data-surface="dark">
    <div className="v4-wrap">
      <nav aria-label="Halaman acara"><Link href="/">Beranda</Link><Link href={eventPath(event)}>Detail acara</Link>
        <Link href={eventPath(event) + "/missions"}>Misi</Link><Link href={eventPath(event) + "/schedule"}>Agenda</Link></nav>
      <h1>{title}</h1>{children}
    </div>
    <UnionMark colored className="campaign-masthead-mark" />
  </header>;
}

export function PublicAgenda({ schedule }: { schedule: PublishedSchedule | null }) {
  if (!schedule?.slots.length) return <p className="campaign-note">Jadwal belum diumumkan.</p>;
  const dayFormat = new Intl.DateTimeFormat("id-ID", { dateStyle: "full", timeZone: schedule.timeZone });
  const timeFormat = new Intl.DateTimeFormat("id-ID", { timeStyle: "short", timeZone: schedule.timeZone });
  const days = Map.groupBy(schedule.slots, ({ startsAt }) => dayFormat.format(new Date(startsAt)));
  return <div className="campaign-agenda">
    <p>Zona waktu {schedule.timeZone}{schedule.revised && " · Jadwal diperbarui"}</p>
    {[...days].map(([day, slots]) => <section key={day}>
      <h3>{day}</h3>
      <ul>{slots.map((slot, index) => <li key={slot.startsAt + slot.mission + index}>
        <span className="campaign-agenda-time">
          <time dateTime={slot.startsAt}>{timeFormat.format(new Date(slot.startsAt))}</time>
          {" – "}<time dateTime={slot.endsAt}>{dayFormat.format(new Date(slot.endsAt)) === day
            ? timeFormat.format(new Date(slot.endsAt)) : eventTime(slot.endsAt, schedule.timeZone)}</time>
        </span>
        <div><strong>{slot.mission}</strong><span>{slot.zone}</span></div>
      </li>)}</ul>
    </section>)}
  </div>;
}
