const notices: Record<string, string> = {
  FORBIDDEN: "Akses untuk tindakan ini tidak tersedia.",
  VERIFICATION_REQUIRED: "Verifikasi email sebelum mendaftar.",
  REGISTRATION_CLOSED: "Pendaftaran acara sedang ditutup.",
  REGISTRATION_EXISTS: "Akun ini sudah memiliki pendaftaran.",
  TERMS_CHANGED: "Ketentuan telah berubah. Muat ulang dan tinjau ketentuan terbaru.",
  CONSENT_REQUIRED: "Persetujuan ketentuan wajib diberikan.",
  INVALID_DEPARTMENT: "Pilih departemen yang tersedia pada acara ini.",
  INVALID_DEPARTMENTS: "Isi daftar departemen yang valid.",
  INVALID_CAPACITY: "Kuota tidak boleh lebih rendah dari jumlah peserta disetujui.",
  INVALID_EVENT: "Periksa zona waktu dan pengaturan acara.",
  EVENT_CHANGED: "Acara telah berubah. Muat ulang sebelum melanjutkan.",
  INVALID_TRANSITION: "Tindakan tersebut belum tersedia untuk status acara saat ini.",
  PROFILE_CHANGED: "Profil tidak dapat diubah. Muat ulang untuk melihat status terbaru.",
  NOT_FOUND: "Data yang diminta tidak tersedia.",
  INVALID_REVIEW_FILTER: "Filter pendaftaran belum valid.",
  INVALID_REVIEW: "Periksa data pemeriksaan.",
  REVIEW_KEY_REUSED: "Permintaan ini sudah digunakan untuk tindakan berbeda. Muat ulang sebelum mencoba lagi.",
  REVIEW_CLOSED: "Periode review sudah ditutup atau daftar tim dikunci.",
  REVIEW_CHANGED: "Pendaftaran telah berubah. Muat ulang sebelum memutuskan.",
  ELIGIBILITY_REQUIRED: "Konfirmasi kelayakan pendaftar dan pastikan akunnya aktif serta terverifikasi.",
  NO_AVAILABLE_SLOT: "Belum ada slot yang dapat diisi.",
  QUEUE_PRIORITY: "Promosikan kandidat tertua yang memenuhi syarat terlebih dahulu.",
  REVIEW_REASON_REQUIRED: "Alasan wajib diisi.",
  INVALID_TEAM_PLAN: "Susunan tim belum valid.",
  INVALID_TEAM_ROSTER: "Seluruh peserta layak harus berada di tepat satu tim dengan ukuran dan ketua yang valid.",
  TEAM_CHANGED: "Rencana tim sudah berubah. Muat ulang untuk melanjutkan.",
  POOL_CHANGED: "Daftar peserta layak sudah berubah. Tinjau susunan kembali.",
  TEAM_REASON_REQUIRED: "Alasan perubahan tim yang sudah terbit wajib diisi.",
  ROSTER_LOCKED: "Roster telah dikunci atau acara tidak dapat diedit.",
  CONFIRM_DRAFT_REPLACE: "Konfirmasi penggantian draf. Tim yang sudah terbit tidak dapat digenerasi ulang.",
  CLOSE_REGISTRATION_FIRST: "Publikasikan acara dan tutup pendaftaran sebelum menerbitkan tim.",
  PUBLISH_SCHEDULE_FIRST: "Publikasikan jadwal yang valid sebelum mengunci roster.",
  TEAM_NOT_READY: "Tinjau dan publikasikan susunan tim yang valid terlebih dahulu.",
  SCHEDULE_CHANGED: "Versi jadwal atau tim telah berubah. Muat ulang sebelum melanjutkan.",
  SCHEDULE_ALREADY_STARTED: "Sesi pada jadwal ini sudah mencapai waktu mulai.",
  INVALID_SCHEDULE: "Periksa struktur sesi dan penugasan.",
  INVALID_MISSIONS: "Lengkapi konfigurasi untuk keempat misi.",
  INVALID_MISSION_RUBRIC: "Rubrik setiap misi harus unik dan berjumlah 100 poin.",
  SCHEDULE_OUTSIDE_EVENT: "Ada sesi di luar waktu acara atau konfigurasi arena sudah berubah.",
  SCHEDULE_ZONE_OVERLAP: "Ada sesi yang bertabrakan di zona yang sama.",
  SCHEDULE_CAPACITY: "Ada sesi yang melebihi kapasitas tim.",
  JUDGE_NOT_AVAILABLE: "Ada juri yang tidak aktif atau tidak berwenang untuk acara ini.",
  SCHEDULE_TEAM_OVERLAP: "Ada jadwal tim yang bertabrakan atau jeda perpindahannya kurang.",
  SCHEDULE_JUDGE_OVERLAP: "Ada penugasan juri yang bertabrakan.",
  SCHEDULE_INCOMPLETE: "Setiap tim harus mendapat satu sesi dan satu juri pada setiap misi.",
};

export function describeDatabaseError(error: { code: string; message: string }) {
  const status = error.code === "42501" ? 403
    : error.code === "P0002" ? 404
    : error.code === "PT409" || error.code === "23505" ? 409
    : error.code.startsWith("22") || error.code.startsWith("23") ? 422
    : 500;

  if (error.code === "23505") return { status, code: "DUPLICATE", message: "Data sudah digunakan atau event aktif sudah tersedia." };

  const message = Object.hasOwn(notices, error.message) ? notices[error.message] : undefined;
  return {
    status,
    code: message ? error.message : status === 422 ? "INVALID_INPUT" : "REQUEST_FAILED",
    message: message ?? (status === 422 ? "Data belum valid. Periksa kembali nilai yang diisi." : "Permintaan belum dapat diproses."),
  };
}
