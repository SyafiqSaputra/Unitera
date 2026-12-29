import { brandColors } from "@/lib/brand-colors";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BrandLockup, MissionSymbol, missionIdentity, UnionArtwork, UnionMark,
} from "@/components/brand/union-mark";
import { buttonVariants } from "@/components/ui/button";
import { isDesignPreviewEnabled } from "@/lib/design-preview";
import { cn } from "@/lib/utils";
import "@/design/unitera-v4.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pratinjau identitas V4", robots: { index: false, follow: false } };

const colors = [
  { key: "violet", name: "Primary Violet" },
  { key: "pink", name: "Soft Pink" },
  { key: "amber", name: "Golden Amber" },
  { key: "mint", name: "Fresh Mint" },
  { key: "cream", name: "Warm Cream" },
  { key: "ink", name: "Deep Ink" },
] as const;

export default function V4Preview() {
  if (!isDesignPreviewEnabled()) notFound();

  return <div className="v4-proof">
    <a className="skip-link" href="#v4-main">Lewati ke konten</a>
    <header className="v4-site-head v4-wrap">
      <Link href="/" aria-label="UNITERA, beranda"><BrandLockup /></Link>
      <nav aria-label="Pratinjau V4">
        <a href="#identitas">Identitas</a>
        <a href="#misi">Misi</a>
        <a href="#komponen">Komponen</a>
      </nav>
    </header>
    <main id="v4-main" tabIndex={-1}>
      <section className="v4-wrap v4-hero" aria-labelledby="v4-title">
        <div className="v4-hero-copy">
          <p className="v4-kicker">Creative Playground ? Identitas V4</p>
          <h1 id="v4-title">Keluar dari rutinitas.<br />Jadi satu tim.</h1>
          <p className="v4-lead">Empat tantangan. Satu pengalaman bersama.</p>
          <a className={cn(buttonVariants(), "v4-button")} href="#misi">Kenali empat misi <span aria-hidden="true">↓</span></a>
        </div>
        <figure className="v4-art" data-surface="dark">
          <UnionArtwork />
          <figcaption><span>Union Assembly</span><span>Studi bentuk</span></figcaption>
        </figure>
      </section>

      <section id="identitas" className="v4-wrap v4-section">
        <header className="v4-section-head">
          <h2>Identitas</h2>
          <p>Empat jalur bertemu di satu titik. Bentuk yang sama menghubungkan poster, tiket, dan penanda misi.</p>
        </header>
        <div className="v4-identity">
          <div className="v4-lockups">
            <div className="v4-mark-board"><BrandLockup stacked /><span>Monokrom</span></div>
            <div className="v4-mark-board" data-surface="dark"><BrandLockup /><span>Versi terang di atas Deep Ink</span></div>
          </div>
          <div className="v4-type">
            <p className="v4-type-display">Beda divisi,<br />satu tim.</p>
            <p>Bricolage Grotesque · Judul</p>
            <p className="v4-type-body">Pendaftaran peserta lintas departemen</p>
            <p>Source Sans 3 · Teks dan formulir</p>
            <div className="v4-small-marks" aria-label="Uji Union Mark pada ukuran 16, 24 dan 32 piksel">
              {[16, 24, 32].map((size) => <span key={size}><span style={{ width: size }}><UnionMark /></span>{size} px</span>)}
            </div>
            <a className="v4-asset-link" href="/brand/union-mark.svg" download>Unduh Union Mark (SVG)</a>
          </div>
        </div>
        <ul className="v4-palette" aria-label="Palet utama">
          {colors.map(({ key, name }) => <li key={key} style={{ "--swatch": `var(--${key})` } as React.CSSProperties}
            data-swatch={key}><strong>{name}</strong><span>{brandColors[key]}</span></li>)}
        </ul>
      </section>

      <section id="misi" className="v4-missions" data-surface="dark">
        <div className="v4-wrap v4-section">
          <header className="v4-section-head">
            <h2>Empat misi</h2>
            <p>Kenali setiap misi lewat nama, bentuk, dan warnanya.</p>
          </header>
          <ul className="v4-mission-grid">
            {missionIdentity.map(({ key, name, line, color }) =>
              <li className="v4-mission" key={key} data-mission={key}>
                <div className="v4-mission-art"><MissionSymbol mission={key} /></div>
                <h3>{name}</h3>
                <p>{line}</p>
                <span>{color}</span>
              </li>)}
          </ul>
        </div>
      </section>

      <section id="komponen" className="v4-wrap v4-section">
        <header className="v4-section-head">
          <h2>Komponen</h2>
          <p>Contoh tampilan untuk peserta dan panitia dengan data sintetis.</p>
        </header>
        <div className="v4-examples">
          <article className="v4-pass" aria-labelledby="v4-pass-title">
            <header data-surface="dark">
              <BrandLockup />
              <h3 id="v4-pass-title">Tiket peserta</h3>
              <p>Peserta Contoh</p>
              <p className="v4-ticket-number">DEMO–0001</p>
            </header>
            <div className="v4-pass-body">
              <div className="v4-code-placeholder"><UnionMark /><span>Area QR</span></div>
              <p>Pratinjau tiket tanpa kode pindai.</p>
            </div>
          </article>
          <div className="v4-ops">
            <section className="v4-component-panel">
              <h3>Status pendaftaran</h3>
              <ul className="v4-status-list">
                <li data-state="success"><span aria-hidden="true">✓</span> Disetujui</li>
                <li data-state="warning"><span aria-hidden="true">…</span> Menunggu pemeriksaan</li>
                <li data-state="danger"><span aria-hidden="true">×</span> Ditolak</li>
                <li data-state="review"><span aria-hidden="true">↺</span> Dalam peninjauan</li>
              </ul>
            </section>
            <section className="v4-component-panel">
              <h3>Contoh validasi</h3>
              <label htmlFor="v4-employee-id">Nomor identitas karyawan</label>
              <input id="v4-employee-id" className="v4-input" type="text" autoComplete="off"
                defaultValue="DEMO" aria-invalid="true" aria-describedby="v4-employee-error" />
              <p id="v4-employee-error">Isi nomor identitas sesuai data kepegawaian.</p>
              <details className="v4-disclosure">
                <summary>Kenapa nomor ini diperlukan?</summary>
                <p>Panitia memeriksa kelayakan pendaftaran berdasarkan data karyawan.</p>
              </details>
            </section>
          </div>
        </div>
      </section>
    </main>
    <footer className="v4-wrap v4-footer"><BrandLockup /><Link href="/">Kembali ke beranda</Link></footer>
  </div>;
}
