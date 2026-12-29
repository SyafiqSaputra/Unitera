# AGENTS.md — UNITERA

## Project overview

UNITERA membantu perusahaan menjalankan acara *team building* dengan registrasi individu, tim lintas departemen, QR check-in, rotasi misi fisik, penilaian juri, serta publikasi dan pengarsipan hasil. Baca [README](README.md) untuk orientasi dan [Progress](docs/PROGRESS.md) untuk milestone aktif.

## Sumber dan prioritas dokumentasi

1. Ikuti arahan terbaru yang secara eksplisit disetujui pemilik proyek. Catat keputusan dan rujukannya di [Decisions](docs/DECISIONS.md). Jika sumber yang telah disetujui bertentangan, ajukan konflik untuk dikonfirmasi sebelum mengerjakan bagian terdampak.
2. Gunakan [PRD](docs/PRD.md) untuk tujuan dan ruang lingkup produk, serta [Requirements](docs/REQUIREMENTS.md) untuk kebutuhan baseline. Verifikasi area yang akan diimplementasikan terhadap PRD asli saat tersedia. Gunakan keputusan yang sudah disetujui untuk menutup pertanyaan terkait.
3. Gunakan [Architecture](docs/ARCHITECTURE.md), [Database Design](docs/DATABASE_DESIGN.md), [User Flow](docs/USER_FLOW.md), dan [UI/UX Guidelines](docs/UI_UX_GUIDELINES.md) untuk detail disiplin masing-masing. Periksa status setiap usulan sebelum menjadikannya dasar implementasi.
4. Pertahankan [Project Knowledge](docs/UNITERA_PROJECT_KNOWLEDGE.md) sebagai rujukan konteks awal. [Development Roadmap](docs/DEVELOPMENT_ROADMAP.md) mengatur urutan pekerjaan dan [Progress](docs/PROGRESS.md) mencatat status aktual.

Perubahan requirement, cakupan milestone, stack, dan aturan bisnis memerlukan persetujuan pemilik proyek. Jika informasinya belum cukup, catat pertanyaan, dampak, dan milestone yang membutuhkan jawaban. Lanjutkan bagian yang sudah jelas dalam lingkup yang disetujui.

## Stack yang disetujui dan arsitektur

- Gunakan satu aplikasi Next.js dengan TypeScript, Tailwind CSS, dan shadcn/ui. Gunakan PostgreSQL dan Supabase untuk database, autentikasi, dan penyimpanan. Gunakan Recharts, Zod, Playwright, Git/GitHub, dan Vercel sesuai perannya.
- Verifikasi package manager, versi runtime, dan kompatibilitas paket sebelum instalasi di M1. Ajukan persetujuan sebelum mengubah stack atau menambah dependensi di luar rencana milestone.
- Jaga validasi dan otorisasi di batas server/database. Susun aturan domain agar dapat dipakai ulang oleh alur yang membutuhkannya. Rujuk [Architecture](docs/ARCHITECTURE.md) untuk prinsip dan usulan pemisahan tanggung jawab.
- Spesifikasikan rute, skema, constraint, relasi, serta RLS melalui desain M2. Gunakan constraint dan transaksi yang sesuai untuk menjaga konsistensi operasi yang dapat diulang atau terjadi bersamaan.

## Standar coding dan keamanan

- Tulis TypeScript yang mudah ditinjau dengan tipe eksplisit pada batas antarmuka yang penting. Validasi input eksternal dengan Zod di server. Gunakan kembali komponen dan aturan bisnis yang sudah ada serta tangani kegagalan pada jalur pemanggilan normal.
- Validasi sesi, peran, dan akses terhadap data atau aksi di server dan database. Verifikasi kelayakan check-in di server dan cakupan akses juri sesuai keputusan yang disetujui.
- Simpan kredensial *service role* di lingkungan server. Jaga secret, file environment pribadi, dan data peserta dari Git, log, serta output pemeriksaan. Template konfigurasi hanya boleh memuat placeholder. QR menggunakan token *opaque* tanpa data pribadi. Rujuk [Decisions](docs/DECISIONS.md) untuk kebijakan siklus hidup dan penggunaan ulang token.
- Batasi perubahan pada tujuan milestone. Pertahankan perilaku yang sudah disepakati dan dokumentasikan dampak perubahan pada pengguna, data, atau operasi.

## UI/UX dan pengujian

- Ikuti [UI/UX Guidelines](docs/UI_UX_GUIDELINES.md) untuk identitas premium, modern, imersif, dan animatif. Periksa pengalaman responsif, fokus keyboard, *reduced motion*, dan state loading, kosong, serta error. Gunakan `ui-ux-pro-max` saat pekerjaan UI/UX dimulai jika tersedia di environment Codex.
- Untuk UI kampanye V4, jalankan kritik visual mandiri dan perbaiki temuan sebelum membagikan preview. Gunakan syarat identitas, komposisi poster, dan pemeriksaan render di [UI/UX Guidelines](docs/UI_UX_GUIDELINES.md).
- Jalankan pemeriksaan yang relevan dengan perubahan. Untuk dokumentasi, periksa tautan, konsistensi, dan status Git. Setelah tooling tersedia, jalankan pemeriksaan tipe, lint, dan build sesuai milestone. Gunakan tes unit untuk aturan domain, tes integrasi untuk batas data dan otorisasi, serta Playwright untuk alur E2E sesuai roadmap.
- Untuk perubahan pada akses, check-in, atau penilaian, verifikasi penolakan akses serta penanganan pengulangan atau operasi serentak bila relevan. Catat perintah, hasil, serta pemeriksaan yang tertunda beserta alasannya.

## Milestone, Git, dan definition of done

1. Mulai dari [Development Roadmap](docs/DEVELOPMENT_ROADMAP.md) dan [Progress](docs/PROGRESS.md). Susun rencana, identifikasi keputusan yang dibutuhkan, dan tunggu persetujuan sebelum memulai milestone. Kerjakan hanya milestone yang sedang disetujui.
2. Periksa status Git sebelum mengubah file dan sebelum review. Pertahankan pekerjaan pengguna dan tinjau file yang akan masuk perubahan. Lakukan commit atau push hanya jika tindakan tersebut diizinkan untuk pekerjaan aktif. Persetujuan M0 saat ini mencakup implementasi dan verifikasi dokumentasi. Commit dan push ditunda.
3. Pekerjaan siap dinyatakan selesai ketika deliverable memenuhi acceptance criteria, pemeriksaan yang relevan lulus atau statusnya dicatat, dokumen konsisten, dan review yang diminta sudah dilakukan. Catat pekerjaan yang masih tertunda dan perbarui progres.

## Pemeliharaan dokumentasi

Perbarui sumber utama untuk topik yang berubah, lalu sesuaikan tautan atau ringkasan yang terdampak. Catat perubahan status keputusan beserta dasar persetujuannya di [Decisions](docs/DECISIONS.md), dan simpan hasil verifikasi di [Progress](docs/PROGRESS.md). Gunakan tautan relatif untuk rujukan antarfile dan periksa kembali tautan setelah memindahkan atau mengganti nama file.

