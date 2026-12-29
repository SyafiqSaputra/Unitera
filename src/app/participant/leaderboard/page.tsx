import { ParticipantEmpty, ParticipantHeading } from "@/components/layout/participant-content";

export const metadata = { title: "Hasil peserta" };

export default function ParticipantResultsPage() {
  return <>
    <ParticipantHeading title="Hasil acara" />
    <ParticipantEmpty title="Hasil belum tersedia"><p>Hasil akan tampil setelah diumumkan secara resmi.</p></ParticipantEmpty>
  </>;
}
