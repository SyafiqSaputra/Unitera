import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLockup } from "@/components/brand/union-mark";
import "@/design/unitera-v4.css";
import "@/design/operations.css";

type OperationLink = { href: string; label: string };
type Navigation = { accessibleName: string; links: readonly OperationLink[] };

export function Operations({
  title, description, desk, active, navigation, accountHref, children,
}: {
  title: string;
  description?: string;
  desk: string;
  active?: string;
  navigation?: readonly Navigation[];
  accountHref?: string;
  children: ReactNode;
}) {
  return <div className="v4-proof ops-shell">
    <a className="skip-link" href="#operations-main">Lewati ke konten</a>
    <aside className="ops-sidebar" data-surface="dark">
      <div className="ops-identity">
        <Link href="/" aria-label="UNITERA, beranda" className="ops-brand"><BrandLockup /></Link>
        <span>{desk}</span>
      </div>
      {navigation?.map(({ accessibleName, links }) => (
        <nav key={accessibleName} aria-label={accessibleName} className="ops-nav">
          {links.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={href === active ? "page" : undefined}>{label}</Link>
          ))}
        </nav>
      ))}
      {accountHref && <Link href={accountHref} className="ops-account">Portal akun</Link>}
    </aside>
    <main className="ops-main" id="operations-main" tabIndex={-1}>
      <header className="ops-heading">
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </header>
      {children}
    </main>
  </div>;
}

const adminHome = { accessibleName: "Pengelolaan acara", links: [{ href: "/admin", label: "Ringkasan" }] };

export function AdminOperations({ eventId, ...props }: Omit<Parameters<typeof Operations>[0], "desk" | "accountHref" | "navigation"> & {
  eventId?: string;
}) {
  const base = "/admin/events/" + eventId;
  const navigation = eventId ? [adminHome, { accessibleName: "Pekerjaan acara", links: [
    { href: base + "/registrations", label: "Pendaftaran" },
    { href: base + "/teams", label: "Tim" },
    { href: base + "/schedule", label: "Misi dan jadwal" },
  ] }] : [adminHome];

  return <Operations {...props} navigation={navigation} desk="Panel panitia" accountHref="/participant" />;
}

export function OpsStatus({ children, tone = "info" }: {
  children: ReactNode; tone?: "info" | "warning" | "danger" | "success" | "review";
}) {
  return <span className="ops-status" data-tone={tone}>{children}</span>;
}
