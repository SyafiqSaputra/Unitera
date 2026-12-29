import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLockup, UnionMark } from "@/components/brand/union-mark";
import "@/design/unitera-v4.css";
import "@/design/participant.css";

export function AccessShell({ title, skipLabel = "Lewati ke formulir", festival = false, children }: {
  title: string;
  skipLabel?: string;
  festival?: boolean;
  children: ReactNode;
}) {
  return <div className="v4-proof access-shell" data-festival={festival || undefined}>
    <a className="skip-link" href="#access-main">{skipLabel}</a>
    <aside data-surface="dark" className="access-identity">
      <Link href="/" className="access-brand" aria-label="UNITERA, beranda"><BrandLockup /></Link>
      {festival ? <figure className="access-event-poster" aria-hidden="true">
        <div className="access-poster-type">Beda divisi,<br /><em>satu tim.</em></div>
        <div className="access-poster-art">
          <UnionMark />
          <Image src="/brand/union-assembly-desktop.webp" alt="" width={1000} height={860} preload unoptimized />
        </div>
        <div className="access-poster-band"><UnionMark /> Team-building internal <UnionMark /></div>
      </figure> : <div className="access-lockup">
        <p>Beda divisi,<br />satu tim.</p>
        <UnionMark colored />
      </div>}
    </aside>
    <main id="access-main" tabIndex={-1} className="access-main">
      <h1>{title}</h1>
      {children}
    </main>
  </div>;
}
