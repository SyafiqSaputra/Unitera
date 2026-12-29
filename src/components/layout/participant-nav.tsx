"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const destinations = [
  ["/participant", "Beranda", "M3 11 12 3l9 8v10h-6v-6H9v6H3Z"],
  ["/participant/ticket", "Tiket", "M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4Z M15 6v12"],
  ["/participant/team", "Tim", "M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z M6 20v-2a6 6 0 0 1 12 0v2 M4 7a2 2 0 0 0 0 4 M20 7a2 2 0 0 1 0 4 M3 19v-2a4 4 0 0 1 2-3 M21 19v-2a4 4 0 0 0-2-3"],
  ["/participant/schedule", "Jadwal", "M4 6h16v14H4Z M8 3v6 M16 3v6 M4 11h16"],
] as const;

export function ParticipantNav() {
  const current = usePathname();
  return <nav aria-label="Menu peserta" className="participant-nav">
    {destinations.map(([href, label, icon]) => <Link key={href} href={href} aria-current={current === href ? "page" : undefined}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65"
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icon} /></svg>{label}
    </Link>)}
  </nav>;
}
