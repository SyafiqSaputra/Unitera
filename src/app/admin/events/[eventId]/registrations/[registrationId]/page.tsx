import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { ActionForm } from "@/components/forms/action-form";
import { AdminOperations } from "@/components/layout/operations";
import { ReviewStatus } from "@/components/layout/review-table";
import { OperationsConfirmation } from "@/components/forms/operations-confirmation";
import { getAccount } from "@/features/identity/account";
import { getReview } from "@/features/registrations/review";
import { reviewRegistration } from "@/features/registrations/review-actions";

const ids = z.object({ eventId: z.uuid(), registrationId: z.uuid() });

export const metadata = { title: "Detail pendaftaran" };

export default async function RegistrationReviewPage({
  params,
}: PageProps<"/admin/events/[eventId]/registrations/[registrationId]">) {
  if (!await getAccount()) redirect("/login");
  const parsed = ids.safeParse(await params);
  if (!parsed.success) notFound();
  const { eventId, registrationId } = parsed.data;
  const base = "/admin/events/" + eventId + "/registrations";
  const result = await getReview(eventId, registrationId);
  if (!result.ok && (result.status === 403 || result.status === 404)) notFound();
  if (!result.ok) return <AdminOperations title="Detail pendaftaran"><p role="alert">{result.message}</p><Link href={base}>Kembali ke daftar</Link></AdminOperations>;
  const { data } = result;

  function reviewFields(action: string) {
    return <>
      <input type="hidden" name="eventId" value={eventId} />
      <input type="hidden" name="registrationId" value={registrationId} />
      <input type="hidden" name="version" value={data.version} />
      <input type="hidden" name="requestKey" value={crypto.randomUUID()} />
      <input type="hidden" name="action" value={action} />
    </>;
  }

  return (
    <AdminOperations title="Detail pendaftaran" eventId={eventId}>
      <Link href={base}>Kembali ke daftar</Link>
      <section className="workflow-card ops-context">
        <div className="ops-cluster"><h2>{data.name}</h2><ReviewStatus status={data.status} /></div>
        <p>{data.registrationNo}</p>
        <dl>
          <dt>Departemen</dt><dd>{data.department}</dd>
          <dt>ID pekerja</dt><dd>{data.employeeId}</dd>
          <dt>Email registrasi</dt><dd>{data.email}</dd>
          <dt>Kontak</dt><dd>{data.phone}</dd>
          {data.reason && <><dt>Alasan keputusan</dt><dd>{data.reason}</dd></>}
        </dl>
      </section>
      {!data.reviewOpen && <p>Review periode ini sudah ditutup.</p>}
      {data.reviewOpen && data.status === "PENDING" && <section className="workflow-card">
        <h2>Pemeriksaan kelayakan</h2>
        <ActionForm key={"approve-" + data.version} action={reviewRegistration} label="Setujui kelayakan">
          {reviewFields("APPROVE")}
          <label className="workflow-checkbox"><input type="checkbox" name="eligible" required /> Saya sudah memeriksa data pekerja dan menyatakan pendaftar memenuhi syarat.</label>
        </ActionForm>
        <OperationsConfirmation key={"reject-dialog-" + data.version} trigger="Tolak pendaftaran"
          description={"Pendaftaran " + data.registrationNo + " atas nama " + data.name + " akan ditolak. Peserta dapat membaca alasan yang kamu isi."}>
          <ActionForm key={"reject-" + data.version} action={reviewRegistration} label="Konfirmasi penolakan">
            {reviewFields("REJECT")}
            <label>Alasan yang boleh dilihat peserta <textarea name="reason" maxLength={500} required /></label>
          </ActionForm>
        </OperationsConfirmation>
      </section>}
      {data.reviewOpen && data.status === "WAITLISTED" && <section className="workflow-card">
        <h2>Promosi daftar tunggu</h2>
        <p>Promosi memakai slot kosong dan mendahulukan kandidat tertua yang masih memenuhi syarat.</p>
        <ActionForm key={"promote-" + data.version} action={reviewRegistration} label="Promosikan kandidat">
          {reviewFields("PROMOTE")}
        </ActionForm>
      </section>}
      {data.reviewOpen && ["PENDING", "WAITLISTED", "APPROVED"].includes(data.status) && (
        <OperationsConfirmation key={"cancel-dialog-" + data.version} trigger="Batalkan pendaftaran"
          description={"Pendaftaran " + data.registrationNo + " atas nama " + data.name + " akan dibatalkan. Jika sudah terbit, tiketnya dicabut."}>
          <ActionForm key={"cancel-" + data.version} action={reviewRegistration} label="Konfirmasi pembatalan">
            {reviewFields("CANCEL")}
            <label>Alasan pembatalan <textarea name="reason" maxLength={500} required /></label>
          </ActionForm>
        </OperationsConfirmation>
      )}
    </AdminOperations>
  );
}
