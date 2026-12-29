import Link from "next/link";
import { OpsStatus } from "@/components/layout/operations";
import { eventTime } from "@/features/events/events";
import { statusLabels } from "@/features/registrations/review-contract";

const tones = { PENDING: "warning", WAITLISTED: "review", APPROVED: "success", REJECTED: "danger", CANCELLED: "danger" } as const;

export function ReviewStatus({ status }: { status: keyof typeof statusLabels }) {
  return <OpsStatus tone={tones[status]}>{statusLabels[status]}</OpsStatus>;
}

export function ReviewTable({ rows, timezone }: {
  rows: readonly {
    name: string; registrationNo: string; department: string; status: keyof typeof statusLabels;
    submittedAt: string; waitlistedAt?: string | null; href?: string;
  }[];
  timezone: string;
}) {
  return <>
    <p className="ops-scroll-help">Geser tabel untuk melihat kolom lainnya.</p>
    <div className="ops-table-frame" role="region" aria-label="Tabel pendaftaran" tabIndex={0}>
      <table className="ops-table">
        <caption>Daftar pendaftaran · {timezone}</caption>
        <thead><tr><th scope="col">Peserta</th><th scope="col" className="ops-table-wide">Departemen</th><th scope="col">Status</th><th scope="col" className="ops-table-wide">Waktu</th></tr></thead>
        <tbody>{rows.map((row) => {
          const date = row.waitlistedAt ?? row.submittedAt;
          const timestamp = <><small>{row.waitlistedAt ? "Masuk antrean" : "Dikirim"}</small><time dateTime={date}>{eventTime(date, timezone)}</time></>;
          return <tr key={row.registrationNo}>
            <th scope="row">
              {row.href ? <Link href={row.href} aria-label={"Detail pendaftaran " + row.name + " " + row.registrationNo}>{row.name}</Link> : row.name}
              <small>{row.registrationNo}</small>
              <small className="ops-table-compact">{row.department}</small>
            </th>
            <td className="ops-table-wide">{row.department}</td>
            <td>
              <ReviewStatus status={row.status} />
              <div className="ops-table-compact ops-table-time">{timestamp}</div>
            </td>
            <td className="ops-table-wide">{timestamp}</td>
          </tr>;
        })}</tbody>
      </table>
    </div>
  </>;
}
