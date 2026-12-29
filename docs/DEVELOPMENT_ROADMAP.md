# UNITERA — Development Roadmap

Urutan ini mengikuti roadmap usulan dari [Project Knowledge](UNITERA_PROJECT_KNOWLEDGE.md). Persetujuan saat ini mencakup dokumentasi dan verifikasi M0. Milestone berikutnya memerlukan persetujuan sebelum pengerjaan. ID O-xx merujuk pada [Decisions](DECISIONS.md). Status aktual ada di [Progress](PROGRESS.md).

| Milestone | Cakupan | Dependensi dan kriteria keluar |
| --- | --- | --- |
| M0 — Setup proyek | Audit konteks dan environment, dokumentasi awal, aturan kerja, serta `.gitignore`. | Deliverable M0 tersedia, rujukan serta ignore diperiksa, dan status Git dilaporkan. Commit awal ditunda sesuai instruksi aktif. |
| M1 — Fondasi aplikasi | Scaffold Next.js, tooling, layout, dan design system. | Persetujuan M1 dan verifikasi package manager, runtime, serta paket sebelum instalasi (O-15). O-01 dan O-02 diperlukan untuk pengesahan arah desain. Scaffold dan tooling dapat dijalankan serta diperiksa. |
| M2 — Data | Skema, migrasi, RLS, validasi, dan seed data pengembangan. | Putuskan detail yang memengaruhi skema dan akses dari O-03 sampai O-12, serta asumsi kapasitas O-13. Migrasi dan seed dapat dijalankan di lingkungan pengembangan. Uji integritas dan akses mencakup kebijakan yang disetujui. |
| M3 — Akses | Autentikasi, sesi, dan otorisasi peran. | Konfirmasi metode dan pemetaan akses (O-05, O-10). Uji sesi dan akses yang diizinkan maupun ditolak. |
| M4 — Registrasi | Landing page, registrasi individu, dan konfirmasi pendaftaran. | O-01, O-03, serta status awal yang disepakati pada O-04. Informasi publik, pengiriman formulir, dan hasil validasi diverifikasi. |
| M5 — Peserta | Dashboard, QR pass, informasi tim, dan jadwal. | Aturan pass dan jadwal (O-06, O-08). Uji peserta dapat mengakses data yang sesuai dan melihat QR pass menurut aturan penerbitan. |
| M6 — Admin | Pengelolaan registrasi, daftar tunggu, check-in, ekspor, dan audit. | O-04, O-06, dan O-12. Uji keputusan registrasi, validasi check-in di server, dan akses ekspor sesuai izin. |
| M7 — Tim | Pengelolaan dan penetapan anggota tim lintas departemen. | O-07. Verifikasi pembentukan tim dan penerapan batasan yang disetujui. |
| M8 — Misi dan hasil | Rotasi misi, skor draf dan final, leaderboard, tampilan langsung, publikasi, laporan, dan arsip. | O-08 hingga O-12 yang relevan. Uji rotasi, lingkup penugasan juri, finalisasi dan koreksi sesuai aturan, serta hasil leaderboard dan publikasi. |
| M9 — Integrasi dan UI | Integrasi alur, penyempurnaan UI, dan aksesibilitas. | Alur peserta, admin, dan juri terhubung. Pengalaman responsif, keyboard, *reduced motion*, serta state penting ditinjau. |
| M10 — Pengujian dan gladi | Tes unit, integrasi, E2E, keamanan, konkurensi, dan simulasi acara. | O-13 untuk target penggunaan serentak. Skenario kritis dan hasil simulasi dicatat, termasuk temuan yang menghalangi kesiapan acara. |
| M11 — Deployment dan operasi | Deployment Vercel, pemantauan, backup, dan pemulihan. | O-14. Lingkungan deployment, pemantauan, backup, serta verifikasi pemulihan ditinjau sesuai pengaturan yang disetujui. |

## Acceptance criteria M0

1. Kondisi repository dan versi tool lokal diverifikasi. Kendala npm di PowerShell beserta perintah yang berfungsi terdokumentasi.
2. Seluruh deliverable dokumentasi M0 tersedia dan project knowledge awal tetap utuh. Kebutuhan terkonfirmasi, usulan, dan pertanyaan terbuka dibedakan serta terhubung ke roadmap.
3. Tautan relatif, konsistensi rujukan, dan aturan `.gitignore` diperiksa. Contoh secret dan artefak lokal terabaikan, sementara contoh file proyek tetap dapat dilacak.
4. Perubahan hanya mencakup dokumentasi dan repository setup M0. Hasil `git status` dilaporkan. Commit awal merupakan pekerjaan yang ditunda, mengikuti instruksi terbaru pemilik proyek.
5. M0 siap ditinjau. Pengerjaan M1 menunggu persetujuan tersendiri.
