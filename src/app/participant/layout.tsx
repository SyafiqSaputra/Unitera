import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { BrandLockup } from "@/components/brand/union-mark";
import { ParticipantNav } from "@/components/layout/participant-nav";
import { getAccount } from "@/features/identity/account";
import "@/design/unitera-v4.css";
import "@/design/participant.css";

export const metadata = { title: "Portal peserta", robots: { index: false, follow: false } };

export default async function ParticipantLayout({ children }: { children: ReactNode }) {
  if (!await getAccount()) redirect("/login");
  return <div className="v4-proof participant-shell">
    <a className="skip-link" href="#participant-main">Lewati ke konten</a>
    <header className="participant-header" data-surface="dark">
      <div className="participant-wrap">
        <Link href="/participant" aria-label="UNITERA, portal peserta"><BrandLockup /></Link>
        <Link href="/participant/profile">Profil</Link>
      </div>
    </header>
    <ParticipantNav />
    <main id="participant-main" className="participant-wrap participant-content" tabIndex={-1}>{children}</main>
  </div>;
}
