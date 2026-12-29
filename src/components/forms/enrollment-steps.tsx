const stages = ["Akun", "Verifikasi", "Data peserta", "Tinjau"];

export function EnrollmentSteps({ current }: { current: number }) {
  return <ol className="enrollment-steps" aria-label="Tahap pendaftaran">
    {stages.map((label, index) => <li key={label} aria-current={index + 1 === current ? "step" : undefined}>
      <span aria-hidden="true">{index + 1}</span>{label}
    </li>)}
  </ol>;
}
