import type { PublicEvent } from "./events";

type Availability = Pick<PublicEvent, "slug" | "registrationOpen" | "registrationPhase" | "availableSlots">;

export function campaignAction(event: Availability | null, onEventPage = false) {
  if (!event) return { href: "/#misi", label: "Kenali misinya", status: "Informasi acara belum diumumkan." };
  if (event.registrationOpen) {
    return event.availableSlots > 0
      ? { href: "/register", label: "Daftar UNITERA", status: "Pendaftaran dibuka." }
      : { href: "/register", label: "Ajukan pendaftaran", status: "Kuota konfirmasi penuh. Pengajuan tetap ditinjau panitia dan dapat masuk daftar tunggu." };
  }
  if (event.registrationPhase === "ONGOING") {
    return { href: "/login", label: "Masuk ke portal", status: "Acara berlangsung." };
  }
  if (event.registrationPhase === "UPCOMING") {
    return {
      href: onEventPage ? "#informasi" : "/event/" + event.slug,
      label: "Lihat informasi acara", status: "Pendaftaran belum dibuka.",
    };
  }
  return {
    href: "/login", label: "Masuk",
    status: event.registrationPhase === "CLOSED" ? "Pendaftaran ditutup." : "Pendaftaran sedang tidak dibuka.",
  };
}
