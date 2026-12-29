import { ActionForm } from "@/components/forms/action-form";
import { saveEvent } from "@/features/events/actions";
import type { AdminEvent } from "@/features/events/events";

export function EventForm({ event }: { event?: AdminEvent }) {
  return (
    <ActionForm action={saveEvent} label={event ? "Simpan pengaturan" : "Simpan draf acara"}>
      {event && <>
        <input type="hidden" name="eventId" value={event.id} />
        <input type="hidden" name="version" value={event.version} />
      </>}
      <label>Nama acara <input name="name" defaultValue={event?.name} maxLength={140} required /></label>
      <label>Alamat halaman (slug) <input name="slug" defaultValue={event?.slug} pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={80} required /></label>
      <label>Deskripsi <textarea name="description" defaultValue={event?.description} maxLength={3000} /></label>
      <label>Lokasi <input name="location" defaultValue={event?.location} maxLength={200} required /></label>
      <label>Kapasitas <input name="capacity" type="number" min={1} step={1} defaultValue={event?.capacity ?? 200} required /></label>
      <label>Zona waktu <input name="timezone" defaultValue={event?.timezone ?? "Asia/Jakarta"} required /></label>
      <p>Masukkan waktu dengan offset, misalnya 2027-01-10T09:00:00+07:00.</p>
      <label>Mulai acara <input name="startsAt" defaultValue={event?.startsAt} required /></label>
      <label>Selesai acara <input name="endsAt" defaultValue={event?.endsAt} required /></label>
      <label>Pendaftaran dibuka <input name="registrationOpensAt" defaultValue={event?.registrationOpensAt} required /></label>
      <label>Pendaftaran ditutup <input name="registrationClosesAt" defaultValue={event?.registrationClosesAt} required /></label>
      <label>Departemen (satu per baris) <textarea name="departments" defaultValue={event?.departments.join("\n")} required /></label>
      <label>Ketentuan acara <textarea name="terms" defaultValue={event?.terms} maxLength={8000} required /></label>
    </ActionForm>
  );
}
