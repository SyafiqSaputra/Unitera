import { notFound } from "next/navigation";
import { OpsStatus, Operations } from "@/components/layout/operations";
import { ReviewTable } from "@/components/layout/review-table";
import { ScheduleSlots } from "@/components/layout/schedule-slots";
import { isDesignPreviewEnabled, isPreviewArea, previewAreas } from "@/lib/design-preview";
import { GatePreview } from "./gate-preview";
import { JudgeScorePreview } from "./judge-preview";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pratinjau desain", robots: { index: false, follow: false } };

export default async function PreviewPage({ params }: PageProps<"/preview/[area]">) {
  const { area } = await params;
  if (!isDesignPreviewEnabled() || !isPreviewArea(area) || area === "peserta") notFound();
  const links = Object.entries(previewAreas).map(([key, item]) => ({ href: "/preview/" + key, label: item.name }));

  return <Operations desk="Pratinjau desain" title={previewAreas[area].title}
    description="UNITERA Simulasi · Data contoh"
    active={"/preview/" + area} navigation={[{ accessibleName: "Pratinjau peran", links }]}>
    {area === "admin" && <>
      <section className="workflow-card ops-context">
        <div className="ops-cluster"><h2>1 dari 12 slot terkonfirmasi</h2><OpsStatus tone="success">Pemeriksaan terbuka</OpsStatus></div>
        <dl className="ops-metrics">
          <div><dt>Menunggu pemeriksaan</dt><dd>1</dd></div>
          <div><dt>Daftar tunggu</dt><dd>1</dd></div>
          <div><dt>Disetujui</dt><dd>1</dd></div>
        </dl>
      </section>
      <ReviewTable timezone="Asia/Jakarta" rows={[
        { name: "Laras Wibawa", registrationNo: "SIM-1044", department: "Operasional", status: "PENDING", submittedAt: "2026-12-18T03:00:00Z" },
        { name: "Nanda Utama", registrationNo: "SIM-1043", department: "Keuangan", status: "WAITLISTED", submittedAt: "2026-12-18T02:00:00Z", waitlistedAt: "2026-12-18T04:25:00Z" },
        { name: "Bayu Prasetya", registrationNo: "SIM-1042", department: "Teknologi", status: "APPROVED", submittedAt: "2026-12-18T01:00:00Z" },
      ]} />
    </>}
    {area === "petugas" && <GatePreview />}
    {area === "juri" && <>
      <ScheduleSlots highlightNext={false} title="Sesi yang ditugaskan" schedule={{
        name: "UNITERA Simulasi", timeZone: "Asia/Jakarta", publishedAt: "2026-12-18T04:00:00Z", revised: false,
        slots: [{ mission: "Brain Blitz", zone: "Arena B", team: "Tim Contoh", startsAt: "2026-12-28T03:00:00Z", endsAt: "2026-12-28T03:20:00Z" }],
      }} />
      <JudgeScorePreview />
    </>}
  </Operations>;
}
