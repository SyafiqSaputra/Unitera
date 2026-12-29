import Link from "next/link";
import type { ReactNode } from "react";
import { reviewStatus, statusLabels } from "@/features/registrations/review-contract";

const statusText: Record<keyof typeof statusLabels, string> = {
  PENDING: "Panitia sedang memeriksa pendaftaranmu.",
  WAITLISTED: "Panitia akan meninjau daftar tunggu saat ada slot yang tersedia.",
  APPROVED: "Pendaftaranmu disetujui. Buka tiket pribadi dari portal.",
  REJECTED: "Pendaftaranmu tidak disetujui.",
  CANCELLED: "Pendaftaranmu telah dibatalkan.",
};

export function RegistrationStatus({ value }: { value: string }) {
  const state = reviewStatus.safeParse(value);
  return state.success ? <div className="participant-status" data-status={state.data}>
    <strong>{statusLabels[state.data]}</strong><p>{statusText[state.data]}</p>
  </div> : <p>Status pendaftaran belum tersedia.</p>;
}

export function ParticipantHeading({ title, children }: { title: string; children?: ReactNode }) {
  return <header className="participant-heading"><h1>{title}</h1>{children}</header>;
}

export function ParticipantEmpty({ title, children }: { title: string; children: ReactNode }) {
  return <section className="participant-panel participant-empty">
    <h2>{title}</h2>{children}<Link href="/participant">Kembali ke portal</Link>
  </section>;
}
