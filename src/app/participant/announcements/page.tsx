import { ParticipantEmpty, ParticipantHeading } from "@/components/layout/participant-content";

export const metadata = { title: "Pengumuman" };

export default function AnnouncementsPage() {
  return <>
    <ParticipantHeading title="Pengumuman" />
    <ParticipantEmpty title="Belum ada pengumuman"><p>Pengumuman panitia akan muncul di sini setelah diterbitkan.</p></ParticipantEmpty>
  </>;
}
