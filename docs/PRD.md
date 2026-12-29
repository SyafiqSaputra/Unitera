# UNITERA — Product Requirements Document

**Status** — Baseline M0 berdasarkan [Project Knowledge](UNITERA_PROJECT_KNOWLEDGE.md). PRD asli dan mockup yang disetujui belum tersedia di workspace. Dokumen ini merangkum tujuan dan cakupan yang tercatat. Verifikasi bagian yang akan diimplementasikan ketika sumber asli tersedia, dan catat penyelesaian perbedaan di [Decisions](DECISIONS.md).

## Tujuan produk

UNITERA menyatukan persiapan, pelaksanaan, dan pengarsipan acara *team building* perusahaan. Peserta mendapatkan informasi untuk mendaftar dan mengikuti acara. Admin mengelola peserta, tim, dan operasi acara. Juri mencatat hasil misi fisik agar leaderboard dan laporan dapat diperbarui.

Target perencanaan acara adalah 200 karyawan, 40 tim lintas departemen, dan lima orang per tim. Batas kapasitas sistem dan target penggunaan serentak masih perlu dikonfirmasi.

## Pengguna dan kebutuhan utama

| Pengguna | Kebutuhan |
| --- | --- |
| Calon peserta | Membaca informasi acara yang tersedia publik dan mengisi registrasi individu. |
| Peserta | Login, memperoleh QR pass pribadi, melihat tim dan jadwal, check-in, mengikuti rotasi misi, dan melihat hasil. |
| Admin | Menyiapkan serta memublikasikan acara, mengelola registrasi dan daftar tunggu, membentuk tim, mengatur jadwal, mengawasi operasi dan penilaian, serta memublikasikan, mengekspor, dan mengarsipkan hasil. |
| Juri | Mengakses penugasan yang diizinkan dan mencatat skor draf serta final untuk misi dan tim yang ditugaskan. |

## Cakupan produk

- Persiapan acara meliputi informasi publik, registrasi tervalidasi, persetujuan manual dan daftar tunggu, penyiapan tim lintas departemen, serta jadwal.
- Pelaksanaan acara meliputi QR pass dan validasi kelayakan check-in, rotasi misi fisik, penilaian juri, leaderboard otomatis, dan tampilan langsung. Aplikasi mendukung operasi misi yang dimainkan secara fisik.
- Penutupan acara meliputi publikasi hasil, laporan, ekspor, dan arsip.

Rincian kemampuan dan batas yang sudah diketahui tercatat di [Requirements](REQUIREMENTS.md). Urutan interaksi tercatat di [User Flow](USER_FLOW.md). Keputusan seperti kelayakan peserta, aturan misi, dan koreksi skor tetap terbuka di [Decisions](DECISIONS.md).
