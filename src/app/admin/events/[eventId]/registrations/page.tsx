import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { ActionForm } from "@/components/forms/action-form";
import { AdminOperations, OpsStatus } from "@/components/layout/operations";
import { ReviewTable } from "@/components/layout/review-table";
import { buttonVariants } from "@/components/ui/button";
import { listAdminEvents } from "@/features/events/events";
import { getAccount } from "@/features/identity/account";
import { listReviews, reviewPageSize } from "@/features/registrations/review";
import { saveReviewCutoff } from "@/features/registrations/review-actions";
import { reviewFilters, statusLabels } from "@/features/registrations/review-contract";

type Props = PageProps<"/admin/events/[eventId]/registrations">;

export const metadata = { title: "Tinjau pendaftaran" };

export default async function ReviewListPage({ params, searchParams }: Props) {
  if (!await getAccount()) redirect("/login");
  const { eventId } = await params;
  if (!z.uuid().safeParse(eventId).success) notFound();
  const base = "/admin/events/" + eventId + "/registrations";
  const query = await searchParams;
  const parsed = reviewFilters.safeParse({
    search: query.search || undefined, status: query.status || undefined,
    department: query.department || undefined, page: query.page || undefined,
  });
  if (!parsed.success) return <AdminOperations title="Tinjau pendaftaran"><Link href={base}>Atur ulang filter</Link></AdminOperations>;
  const filters = parsed.data;
  const [result, events] = await Promise.all([listReviews(eventId, filters), listAdminEvents()]);
  if (!result.ok && (result.status === 403 || result.status === 404)) notFound();
  if (!result.ok) return <AdminOperations title="Tinjau pendaftaran"><p role="alert">{result.message}</p><Link href={base}>Coba lagi</Link></AdminOperations>;
  const { data } = result;
  const timezone = events.find((event) => event.id === eventId)?.timezone ?? "UTC";

  function pageLink(page: number) {
    const fields = new URLSearchParams();
    if (filters.search) fields.set("search", filters.search);
    if (filters.status) fields.set("status", filters.status);
    if (filters.department) fields.set("department", filters.department);
    fields.set("page", String(page));
    return base + "?" + fields.toString();
  }

  return (
    <AdminOperations title="Tinjau pendaftaran" description={data.eventName} eventId={eventId} active={base}>
      <section className="workflow-card ops-context" aria-labelledby="review-event-title">
        <div className="ops-cluster">
          <h2 id="review-event-title">{data.confirmed} dari {data.capacity} slot terkonfirmasi</h2>
          <OpsStatus tone={data.reviewOpen ? "success" : "info"}>{data.reviewOpen ? "Pemeriksaan terbuka" : "Pemeriksaan ditutup"}</OpsStatus>
        </div>
        {data.firstEligible && data.reviewOpen && data.confirmed < data.capacity && (
          <Link href={base + "/" + data.firstEligible}>Buka kandidat FIFO berikutnya</Link>
        )}
        <details>
          <summary>Atur batas review</summary>
          <ActionForm action={saveReviewCutoff} label="Simpan batas review">
            <input type="hidden" name="eventId" value={eventId} />
            <input type="hidden" name="version" value={data.eventVersion} />
            <label>Batas review (ISO dengan offset) <input name="cutoff" defaultValue={data.reviewCutoff} required /></label>
          </ActionForm>
        </details>
      </section>
      <form action={base} className="workflow-form ops-filters" aria-label="Filter pendaftaran">
        <label>Cari nama, nomor pendaftaran, atau ID pekerja
          <input type="search" name="search" defaultValue={filters.search} maxLength={120} />
        </label>
        <div className="workflow-field">
          <label htmlFor="review-filter-status">Status</label>
          <select id="review-filter-status" name="status" defaultValue={filters.status ?? ""}>
            <option value="">Semua status</option>
            {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div className="workflow-field">
          <label htmlFor="review-filter-department">Departemen</label>
          <select id="review-filter-department" name="department" defaultValue={filters.department ?? ""}>
            <option value="">Semua departemen</option>
            {data.departments.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </div>
        <div className="workflow-actions ops-filter-actions">
          <button className={buttonVariants()}>Terapkan filter</button>
          <Link href={base}>Atur ulang</Link>
        </div>
      </form>
      <dl className="ops-metrics">
        {Object.entries(statusLabels).map(([status, label]) => (
          <div key={status}><dt>{label}</dt><dd>{data.counts[status as keyof typeof statusLabels] ?? 0}</dd></div>
        ))}
      </dl>
      <p>{data.total} pendaftaran sesuai filter</p>
      {data.rows.length === 0 ? <section className="workflow-card"><h2>Tidak ada pendaftaran pada halaman ini</h2>
        {(filters.search || filters.status || filters.department || filters.page > 1) && <Link href={base}>Kembali ke semua pendaftaran</Link>}
      </section> : <ReviewTable timezone={timezone} rows={data.rows.map((row) => ({ ...row, href: base + "/" + row.id }))} />}
      <nav aria-label="Halaman pendaftaran" className="workflow-actions">
        {filters.page > 1 && <Link href={pageLink(filters.page - 1)}>Sebelumnya</Link>}
        {filters.page * reviewPageSize < data.total && <Link href={pageLink(filters.page + 1)}>Berikutnya</Link>}
      </nav>
    </AdminOperations>
  );
}
