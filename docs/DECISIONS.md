# UNITERA — Decisions

Daftar ini menyimpan status keputusan. Saat pertanyaan ditutup, catat keputusan, alasan, pihak yang menyetujui, referensi persetujuan, dan dokumen yang terdampak. [Project Knowledge](UNITERA_PROJECT_KNOWLEDGE.md) tetap menjadi rujukan rekonstruksi awal.

## Persetujuan arah visual V3

Pemilik proyek menyetujui arah visual dan kerangka UI V3 pada review Fase 1. Pratinjau halaman publik dan empat peran menjadi dasar desain untuk fase berikutnya. Persetujuan ini menyelesaikan review arah desain pada `O-02` di [PRD lengkap](UNITERA-PRD-COMPLETE.md#planning). Aset final ditinjau saat konten acara siap. Lihat [Progress](PROGRESS.md#fase-1--fondasi-teknis-dan-pratinjau-v3).

## Terkonfirmasi

| ID | Keputusan | Dasar dan rujukan |
| --- | --- | --- |
| C-01 | UNITERA mendukung acara *team building* internal dengan registrasi individu, tim lintas departemen, dan misi fisik. Angka 200 peserta, 40 tim, dan lima orang per tim adalah target acara. | Project Knowledge dan [PRD](PRD.md) |
| C-02 | Cakupan baseline mencakup registrasi tervalidasi, persetujuan manual dan daftar tunggu, QR pass, check-in dengan pemeriksaan kelayakan di server, penilaian draf/final, leaderboard, tampilan langsung, laporan, dan arsip. Empat misi masing-masing bernilai maksimum 100 poin. | Project Knowledge dan [Requirements](REQUIREMENTS.md) |
| C-03 | Gunakan satu aplikasi Next.js dan stack yang tercantum di [README](../README.md). | Project Knowledge dan persetujuan lingkup M0 oleh pemilik proyek |
| C-04 | Identitas UI premium, modern, imersif, animatif, dan khas. Gunakan `ui-ux-pro-max` pada tahap UI/UX jika tersedia. | Project Knowledge dan arahan M0 pemilik proyek, dirinci di [UI/UX Guidelines](UI_UX_GUIDELINES.md) |
| C-05 | M0 meliputi dokumentasi dan konfigurasi ignore. Instalasi, scaffold, fitur, database, commit, push, dan M1 menunggu otorisasi pada tahap yang sesuai. | Instruksi implementasi M0 dari pemilik proyek dan [Progress](PROGRESS.md) |

### Prioritas antrean Fase 3

Pemilik proyek menyetujui opsi **Dahulukan daftar tunggu (FIFO)**. Saat slot kosong dan antrean memuat kandidat aktif dan terverifikasi, approval baru tetap masuk antrean. Admin mempromosikan kandidat pertama yang memenuhi syarat berdasarkan waktu masuk antrean, lalu ID jika waktunya sama. Kapasitas diperiksa kembali di transaksi promosi. Kandidat yang dilewati karena identitas akun tidak aktif atau belum terverifikasi dicatat dalam audit promosi. [PRD lengkap `E.2](UNITERA-PRD-COMPLETE.md#planning)

Di lingkungan pengembangan, batas review awal mengikuti waktu mulai acara sampai admin menyimpan batas yang lebih awal. Batas operasional acara, prosedur pengecualian setelah lock, prosedur penerbitan ulang serta masa berlaku QR, dan jendela check-in menunggu keputusan terkait acara nyata. [Rencana implementasi](IMPLEMENTATION_PLAN.md)

## Usulan desain

| ID | Usulan | Tahap pembahasan |
| --- | --- | --- |
| P-01 | Susunan Next.js dengan batas validasi dan otorisasi server serta layanan domain di atas Supabase/PostgreSQL. Otorisasi server/database dan kerahasiaan kredensial *service role* menjadi prinsip desain. | M2 dan M3, lihat [Architecture](ARCHITECTURE.md) |
| P-02 | Pengelompokan area data, pencegahan duplikasi dengan constraint dan transaksi yang sesuai, serta token QR *opaque* tanpa data pribadi. | M2 sebelum migrasi terkait, lihat [Database Design](DATABASE_DESIGN.md) |
| P-03 | Leaderboard diturunkan dari skor final yang memenuhi syarat. Mekanisme penyajian data, aturan skor seri, dan dampak koreksi memerlukan desain lanjutan. | M2 bila memengaruhi model data, dan M8 sebelum penilaian serta publikasi hasil |

## Pertanyaan terbuka

Kolom terakhir menunjukkan kapan jawaban mulai diperlukan untuk pekerjaan yang bergantung padanya. Keputusan yang memengaruhi skema atau akses dibahas sebelum desain bagian tersebut di M2.

| ID | Pertanyaan yang membutuhkan konfirmasi | Dibutuhkan mulai |
| --- | --- | --- |
| O-01 | Di mana PRD asli dan mockup yang disetujui dapat dirujuk? Apa narasi acara dan informasi yang disetujui untuk publikasi? | M1 untuk arah desain, M4 untuk konten publik |
| O-02 | Palet, tipografi, dan aset visual mana yang disetujui? | M1 sebelum pengesahan design system |
| O-03 | Field registrasi, validasi, dan kriteria kelayakan apa yang berlaku? | M2 untuk model data, M4 untuk registrasi |
| O-04 | Bagaimana aturan persetujuan manual, daftar tunggu, dan perpindahan status? | M2 untuk model data, M6 untuk operasi admin |
| O-05 | Metode autentikasi apa yang dipakai dan bagaimana hubungan akun dengan peserta, admin, dan juri? | M2 jika memengaruhi model akses, M3 untuk implementasi |
| O-06 | Kapan QR diterbitkan dan kedaluwarsa, bagaimana penggunaan ulang ditangani, dan apa aturan kelayakan serta pengecualian check-in? | M2 untuk desain data, M5 untuk pass, M6 untuk check-in |
| O-07 | Apa aturan penetapan anggota dan komposisi tim lintas departemen? | M2 untuk constraint yang relevan, M7 untuk penetapan tim |
| O-08 | Apa jadwal acara, urutan dan durasi rotasi, serta pengecualian jadwal? | M2 jika memengaruhi model, M5 untuk jadwal peserta, M8 untuk rotasi |
| O-09 | Apa aturan, rubrik, dan pengecualian penilaian pada tiap misi? | M2 jika memengaruhi model skor, M8 untuk penilaian |
| O-10 | Apa cakupan penugasan dan izin juri, siapa yang berwenang mengoreksi skor final, dan bagaimana koreksi dicatat? | M2 untuk model/RLS, M3 untuk otorisasi, M8 untuk penilaian |
| O-11 | Bagaimana peringkat ditentukan saat skor sama dan bagaimana hasil dipublikasikan pada kasus tersebut? | M8 sebelum leaderboard |
| O-12 | Apa kebijakan privasi, akses, dan retensi untuk data peserta, laporan, ekspor, log, dan arsip? | M2 untuk data/RLS, M6 untuk ekspor dan audit |
| O-13 | Berapa kapasitas serentak yang diharapkan pada registrasi, check-in, penilaian, dan tampilan langsung? | M2 untuk asumsi desain, M10 untuk skenario pengujian |
| O-14 | Apa pengaturan lingkungan deployment dan kebutuhan pemantauan, backup, serta pemulihan? | M11, atau sebelum tahap yang bergantung pada lingkungan terkait |
| O-15 | Package manager serta versi runtime dan paket mana yang disetujui setelah verifikasi kompatibilitas? | M1 sebelum instalasi |

## Tinjauan operasional Fase 4

Untuk O-07–O-09, implementasi lokal mengikuti baseline [PRD lengkap](UNITERA-PRD-COMPLETE.md). Tim terdiri dari 4–5 peserta layak, metode seimbang dan acak memakai seed, rotasi empat misi memiliki durasi awal 20 menit dan jeda 5 menit, dan setiap tim mendapat satu juri utama per misi. Arena, kapasitas, durasi, dan rubrik diisi lewat panel admin.

Preferensi fairness, pengecualian penggantian anggota setelah roster dikunci, kapasitas serta jadwal venue, kebutuhan juri, dan cara mengukur rubrik masih membutuhkan pengesahan panitia untuk pelaksanaan acara. Bukti teknis lokal tercatat di [Progress](PROGRESS.md#fase-4--tim-misi-dan-jadwal).

## Creative Playground ? 24 Desember 2026

Atas arahan pemilik proyek, Creative Playground menggantikan palet Kinetic Expedition dalam spesifikasi V4. [Token CSS](../src/design/colors.css) menjadi rujukan warna runtime dan ekspor aset. Mind Maze memakai Primary Violet, Build Lab Golden Amber, Brain Blitz Fresh Mint dan Strategy Room Soft Pink. Warm Cream dan Deep Ink menjadi dasar permukaan terang dan gelap. Gunakan putih di atas Violet dan Deep Ink di atas warna terang. Status operasional tetap memiliki label serta token tersendiri.

Rangkaian halaman, Union Mark, tipografi, gerak berbasis scroll dan perilaku produk tetap mengikuti spesifikasi. Tangan dan matahari merupakan usulan ilustrasi kampanye. Persetujuan akhir desain dan keputusan rilis tetap terpisah.
