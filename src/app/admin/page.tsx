import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/forms/action-form";
import { AdminOperations, Operations, OpsStatus } from "@/components/layout/operations";
import { OperationsConfirmation } from "@/components/forms/operations-confirmation";
import { buttonVariants } from "@/components/ui/button";
import { transitionEvent } from "@/features/events/actions";
import { eventTime, listAdminEvents } from "@/features/events/events";
import { getAccount } from "@/features/identity/account";
import { EventForm } from "./event-form";
import { StaffPanel } from "./staff-panel";

const eventStates: Record<string, string> = {
  DRAFT: "Draf", PUBLISHED: "Terpublikasi", ONGOING: "Berlangsung",
  COMPLETED: "Selesai", ARCHIVED: "Diarsipkan", CANCELLED: "Dibatalkan",
};

export const metadata = { title: "Pengelolaan acara" };

export default async function AdminPage() {
  const account = await getAccount();
  if (!account) redirect("/login");
  if (!account.superAdmin && !account.roles.some(({ role }) => role === "EVENT_ADMIN")) {
    return <Operations title="Akses tidak tersedia" desk="Panel panitia"><Link href="/participant">Kembali ke portal</Link></Operations>;
  }
  const events = await listAdminEvents();

  return (
    <AdminOperations title="Pengelolaan acara" active="/admin" description="Pilih acara untuk meninjau pendaftaran, tim, atau jadwal.">
      {account.superAdmin && <details className="workflow-card"><summary>Buat acara</summary><EventForm /></details>}
      {events.length === 0 && <section className="workflow-card"><h2>Belum ada acara</h2>
        <p>{account.superAdmin ? "Buat acara untuk mulai menyiapkan pendaftaran." : "Hubungi panitia untuk mendapat penugasan acara."}</p>
      </section>}
      {events.map((event) => {
        const transition = event.status === "DRAFT" ? "PUBLISH" : "CLOSE_REGISTRATION";
        const canTransition = event.status === "DRAFT" || (event.status === "PUBLISHED" && !event.registrationClosed);
        const base = "/admin/events/" + event.id;
        const transitionLabel = transition === "PUBLISH" ? "Publikasikan acara" : "Tutup pendaftaran";
        return (
          <section key={event.id} className="workflow-card ops-context">
            <div className="ops-cluster"><h2>{event.name}</h2><OpsStatus>{eventStates[event.status] ?? event.status}</OpsStatus></div>
            <p><time dateTime={event.startsAt}>{eventTime(event.startsAt, event.timezone)}</time> · {event.timezone} · {event.location}</p>
            {event.registrationClosed && <p>Pendaftaran ditutup</p>}
            <nav className="ops-tasks" aria-label={"Pekerjaan " + event.name}>
              <Link href={base + "/registrations"} className={buttonVariants()}>Tinjau pendaftaran</Link>
              <Link href={base + "/teams"}>Pembentukan tim</Link>
              <Link href={base + "/schedule"}>Misi dan jadwal</Link>
              {event.status === "PUBLISHED" && <Link href={"/event/" + event.slug}>Halaman publik</Link>}
            </nav>
            {["DRAFT", "PUBLISHED"].includes(event.status) && (
              <details><summary>Pengaturan acara</summary><EventForm event={event} /></details>
            )}
            {["DRAFT", "PUBLISHED", "ONGOING"].includes(event.status) && <StaffPanel eventId={event.id} />}
            {canTransition && <OperationsConfirmation key={event.version} trigger={transitionLabel}
              description={transition === "PUBLISH"
                ? event.name + " akan tersedia di halaman publik sesuai pengaturan acara."
                : "Pengajuan baru untuk " + event.name + " akan ditutup."}>
              <ActionForm action={transitionEvent} label={transitionLabel}>
                <input type="hidden" name="eventId" value={event.id} />
                <input type="hidden" name="version" value={event.version} />
                <input type="hidden" name="transition" value={transition} />
              </ActionForm>
            </OperationsConfirmation>}
          </section>
        );
      })}
    </AdminOperations>
  );
}
