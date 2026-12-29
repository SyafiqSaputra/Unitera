import { redirect } from "next/navigation";
import { DigitalPass } from "@/components/layout/digital-pass";
import { ParticipantEmpty, ParticipantHeading } from "@/components/layout/participant-content";
import { getPublicEvent } from "@/features/events/events";
import { getAccount } from "@/features/identity/account";
import { getOwnTicket } from "@/features/registrations/ticket";
import { getMyTeam } from "@/features/teams/teams";

export const metadata = { title: "Tiket UNITERA" };

export default async function TicketPage() {
  if (!await getAccount()) redirect("/login");
  const event = await getPublicEvent();
  const ticket = event && await getOwnTicket(event.id);
  const team = ticket && event && await getMyTeam(event.id);

  return (
    <>
      <ParticipantHeading title="Tiket UNITERA" />
      {event && ticket ? <DigitalPass eventName={ticket.eventName} name={ticket.name} department={ticket.department}
        ticketNo={ticket.ticketNo} qr={"/api/v1/me/ticket?eventId=" + event.id}
        team={team && !team.needsReview ? team.name : undefined} />
        : <ParticipantEmpty title="Tiket aktif belum tersedia"><p>Cek status pendaftaranmu di portal.</p></ParticipantEmpty>}
    </>
  );
}
