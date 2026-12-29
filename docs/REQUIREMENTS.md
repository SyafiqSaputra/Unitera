# UNITERA — Requirements

## Status dan sumber

Kebutuhan **terkonfirmasi dalam baseline** tercantum di bawah dan dapat ditelusuri ke [Project Knowledge](UNITERA_PROJECT_KNOWLEDGE.md). Status tersebut menunjukkan kebutuhan yang sudah ditetapkan dalam konteks yang tersedia. Rincian yang masih memerlukan persetujuan dicatat di [Decisions](DECISIONS.md). Usulan arsitektur dan desain data memiliki status tersendiri di [Architecture](ARCHITECTURE.md) dan [Database Design](DATABASE_DESIGN.md).

## Kebutuhan fungsional

| ID | Kebutuhan terkonfirmasi | Batas atau rujukan keputusan |
| --- | --- | --- |
| REQ-01 | Informasi acara dapat diakses publik. Admin mengonfigurasi dan memublikasikan acara. | Narasi acara dan bahan desain pada O-01. |
| REQ-02 | Calon peserta dapat mendaftar secara individu. Input registrasi divalidasi. | Field dan kelayakan pada O-03. |
| REQ-03 | Admin dapat meninjau, mencari, dan mengekspor registrasi, serta melakukan persetujuan manual dan mengelola daftar tunggu. | Aturan persetujuan dan daftar tunggu pada O-04. |
| REQ-04 | Peserta login dan memperoleh QR pass pribadi. | Metode autentikasi pada O-05 dan aturan QR pada O-06. |
| REQ-05 | Admin membentuk tim lintas departemen sebelum acara. Peserta dapat melihat tim dan jadwal. | Aturan penetapan tim pada O-07 dan jadwal pada O-08. |
| REQ-06 | Acara mendukung check-in QR, dengan verifikasi kelayakan check-in di server. | Siklus hidup QR, penggunaan ulang, dan aturan check-in pada O-06. |
| REQ-07 | Aplikasi mendukung rotasi misi fisik. | Jadwal rotasi dan pengecualiannya pada O-08. Aturan dan rubrik misi pada O-09. |
| REQ-08 | Juri yang berwenang dapat mencatat skor draf dan final untuk misi dan tim yang ditugaskan. | Izin rinci, lingkup penugasan, dan koreksi skor pada O-10. |
| REQ-09 | Sistem memperbarui leaderboard secara otomatis dan menyediakan tampilan langsung. Admin memublikasikan hasil. | Aturan skor seri pada O-11 dan sasaran penggunaan serentak pada O-13. |
| REQ-10 | Admin dapat mengakses laporan, ekspor, dan arsip acara. | Privasi dan retensi data pada O-12. |

## Misi dan batas poin

| Misi | Maksimum poin |
| --- | ---: |
| Mind Maze | 100 |
| Build Lab | 100 |
| Brain Blitz | 100 |
| Strategy Room | 100 |
| Total | 400 |

Batas poin di atas tercatat dalam baseline. Cara perolehan poin, rubrik, koreksi, dan urutan peringkat saat seri memerlukan keputusan pada O-09 hingga O-11.

## Persyaratan lintas fitur

| ID | Kebutuhan terkonfirmasi | Rujukan |
| --- | --- | --- |
| REQ-11 | Pengalaman peserta dan admin responsif, dengan kontrol yang aksesibel, *reduced motion*, dan state loading, kosong, serta error. | [UI/UX Guidelines](UI_UX_GUIDELINES.md) |
| REQ-12 | Tampilan memiliki identitas khas, premium, modern, imersif, dan animatif dengan motion yang bermakna. | [UI/UX Guidelines](UI_UX_GUIDELINES.md), O-01, dan O-02 |

Target jumlah peserta dan tim dicatat sebagai asumsi skala acara di [PRD](PRD.md). Target konkurensi, kebutuhan operasi produksi, dan kebijakan data tetap terbuka.
