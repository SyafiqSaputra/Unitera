# UNITERA — Rencana Implementasi

**Status** — Fase 1–4 selesai di lingkungan pengembangan. Pembentukan tim, rotasi, publikasi jadwal, dan lock roster diverifikasi dengan data sintetis. Lihat [hasil verifikasi Fase 4](PROGRESS.md#fase-4--tim-misi-dan-jadwal).

Rencana ini mengikuti [PRD lengkap v2.0](UNITERA-PRD-COMPLETE.md). [Roadmap awal](DEVELOPMENT_ROADMAP.md) mencatat urutan sebelum PRD lengkap tersedia. ID kebutuhan dan keputusan di bawah merujuk pada PRD lengkap.

## Sasaran V1

V1 menjalankan satu event aktif, dari informasi publik, akun terverifikasi, dan registrasi individu hingga pembentukan tim, check-in, penilaian misi fisik, publikasi hasil, dan arsip. Cakupan P0 juga meliputi pengumuman portal, undangan staf, audit, dan ekspor CSV/XLSX. Layar khusus TV/LED, notifikasi acara otomatis, undian, dan permainan digital tercatat sebagai P1. Dashboard multi-event dan SaaS multi-tenant tercatat sebagai P2.

Stack mengikuti PRD. Satu aplikasi Next.js App Router menggunakan TypeScript, Tailwind CSS, shadcn/ui, Supabase Auth dan PostgreSQL, Supabase Storage bila diperlukan, Zod, Recharts, Vitest, Playwright, Git/GitHub, dan Vercel. Package manager, versi runtime, dan paket ditetapkan setelah verifikasi kompatibilitas.

## Urutan fase

| Fase | Pekerjaan dan hasil demo | Syarat selesai |
| --- | --- | --- |
| **0 — Penyelarasan M0.3** | Petakan seluruh P0, status, izin, dan skenario uji ke fase. Tinjau perbedaan dengan roadmap awal dan catat keputusan yang dibutuhkan. | Pemilik proyek menyetujui urutan dan batas P0. Keputusan telah dipetakan ke fase yang membutuhkannya. |
| **1 — Fondasi teknis dan review desain V3** | Setelah fase disetujui, siapkan aplikasi, tooling, Supabase lokal, migrasi awal, batas akses database, dan kerangka UI. Tinjau poster ekspedisi Indonesia, pengalaman peserta di ponsel, panel admin desktop, serta layar petugas dan juri. | `O-15` jelas sebelum instalasi dan `O-02` sebelum design system dikunci. Build, typecheck, lint, migrasi dari database kosong, dan tes akses awal dapat dijalankan. |
| **2 — Event publik, akun, dan registrasi** | `EVT`, `PUB`, `AUTH`, `REG`, dan provisioning `STF`. Demo admin memublikasikan event, peserta membuat akun, memverifikasi email, melengkapi form, dan melihat `PENDING`. Siapkan undangan dan deaktivasi staf serta juri. | Draf event tetap privat. Server menolak registrasi dari akun belum terverifikasi, di luar periode, atau duplikat. Akses lintas akun dan akun nonaktif ditolak. Konfirmasi detail yang memengaruhi skema dan identitas pada `O-03` dan `O-05`. |
| **3 — Review admin, antrean, dan QR pass** | `APR`, `ADM`, `TKT`, dan bagian status `PRT`. Demo approve, reject, waitlist, promosi, dan cancel. Peserta approved memperoleh QR pribadi meski tim belum diumumkan. | Dua approval serentak dari kondisi 199/200 menghasilkan satu approval, satu waitlist, dan satu tiket baru. Kegagalan penerbitan membatalkan approval. Retry aman dan cancel mencabut tiket. Putuskan prioritas antrean dan aturan tiket yang relevan (`O-04`, `O-06`). |
| **4 — Tim, misi, dan jadwal** | `TEAM`, konfigurasi `MIS`, `SCH`, serta tampilan tim dan jadwal di `PRT`. Kerjakan generator dan review tim, kemudian rotasi, penugasan juri, publikasi jadwal, dan lock roster. | Setiap peserta eligible masuk tepat satu tim. Generator dapat diulang dengan seed yang sama. Draf usang dan pembagian yang tidak memenuhi ukuran 4–5 ditolak. Jadwal mencakup empat misi per tim dan menolak benturan tim, zona, juri, atau kelebihan kapasitas. Konfirmasi `O-07`–`O-09` untuk bagian terkait. |
| **5 — Check-in dan kesiapan kompetisi** | `CHK`. Demo scan QR, pencarian manual, konfirmasi petugas, koreksi admin, cutoff, dan penentuan kelayakan tim. | Pemindaian berulang atau konfirmasi serentak menghasilkan satu kehadiran dan mempertahankan waktu pertama. Tiket dicabut dan permintaan di luar jendela ditolak. Tim dengan kurang dari empat anggota hadir tidak bisa memulai misi. Konfirmasi SOP identitas, fallback, dan koreksi (`O-06`, `O-07`). |
| **6 — Penilaian dan publikasi hasil** | `MIS-02`, `SCR`, `LDB`, dan hasil di `PRT`. Demo penugasan juri, skor draf/final, leaderboard sementara, publikasi snapshot final, serta reopen dan republish. | Juri hanya bisa menilai penugasan yang sah. Draf dikecualikan dari klasemen dan server memvalidasi rubrik. Outcome belum lengkap memblokir publikasi. Seri dan DNS/DQ teruji. Reopen mempertahankan histori dan menandai hasil sedang ditinjau. Konfirmasi rubrik, koreksi, dan visibilitas klasemen (`O-09`–`O-11`). |
| **7 — Laporan, pengumuman, dan arsip** | `REP`, `ANC`, `CLS`, serta review cakupan `AUD`. Demo ekspor CSV/XLSX terfilter, rekonsiliasi angka, pengumuman sesuai audiens, dan pengarsipan. Audit aksi kritis ditambahkan pada fase fitur yang melakukan aksi tersebut. | Ekspor cocok dengan sumber dan versi hasil, ID bernol awal tetap utuh, konten formula ditangani aman, dan kredensial serta token QR dikecualikan. Arsip baca-saja untuk operasi normal. Akses, privasi, dan retensi disetujui sebelum penggunaan data asli (`O-12`). |
| **8 — Staging, gladi, dan rilis** | Jalankan UAT P0 dengan data sintetis, uji perangkat venue, jaringan, email, beban, backup/restore, monitoring, dan rollback. | Semua skenario P0 lulus, temuan kritis ditutup, target performa diukur, dan pemulihan terbukti lewat latihan. Produksi memerlukan persetujuan operasional tersendiri setelah konfigurasi acara, data, dan infrastruktur disahkan (`O-01`, `O-12`–`O-14`). |

## Keputusan sebelum pekerjaan terkait

1. **Sebelum fondasi dan desain dikunci.** Verifikasi toolchain dan SDK. Sahkan bagian desain V3 yang akan dipakai, termasuk komposisi publik, tipografi, aset, dan motion. Uji akses keyboard, kontras, zoom, dan reduced motion sepanjang pengerjaan UI.
2. **Sebelum registrasi, approval, dan QR.** Konfirmasi format ID pekerja dan WhatsApp, sumber verifikasi karyawan, master departemen, consent, dan provisioning akun. Putuskan apakah approval baru boleh mengambil slot ketika kandidat eligible sudah menunggu, beserta cutoff, pembatalan, dan penerbitan ulang tiket.
3. **Sebelum jadwal dan penilaian.** Sahkan fairness tim, jumlah juri, kapasitas arena, peralatan, jadwal, rubrik terukur, DNS/DQ, koreksi skor, dan visibilitas klasemen sementara. Jadwal dua batch dalam PRD dipakai sebagai skenario simulasi sampai panitia mengesahkan kondisi acara.
4. **Sebelum data asli dan produksi.** Sahkan event, privasi dan retensi, domain dan SMTP, biaya serta kapasitas, backup/restore, penanggung jawab insiden, dan bukti gladi.

## Verifikasi dan persetujuan

Setiap fase membawa bukti demo, tes sesuai fitur, review perubahan, risiko yang masih terbuka, dan cara pemulihan yang relevan. Gunakan tes unit untuk aturan domain, tes database dan integrasi untuk akses, transaksi, serta konkurensi, Playwright untuk alur ujung ke ujung, dan perangkat venue untuk gladi. Untuk migrasi, uji dahulu di lokal atau staging dan rencanakan pemulihan yang kompatibel sebelum rilis.

## Rencana kerja Fase 1 — Fondasi teknis dan review desain V3

**Hasil demo** — Aplikasi UNITERA dapat dijalankan di mesin pengembangan. Kerangka publik dan panel operasional dapat ditinjau menggunakan data sintetis. Database pengembangan dapat dibuat ulang dari migrasi dan akses di luar batas yang ditetapkan ditolak. Rujukan utama ada di [arsitektur dan stack PRD](UNITERA-PRD-COMPLETE.md#b2), [strategi uji](UNITERA-PRD-COMPLETE.md#b12), dan [desain V3](UNITERA-PRD-COMPLETE.md#design).

### Kondisi tooling dan keputusan sebelum instalasi

| Area | Hasil pemeriksaan dan rencana |
| --- | --- |
| Node.js dan npm | Lokal terdeteksi Node.js `v22.16.0` dan npm `10.9.2` melalui `npm.cmd` di PowerShell. Usulan awal memakai lini Node.js `22.x` dan npm dengan `package-lock.json`, sesuai arah ADR-09. Pilih patch Node.js dan versi npm yang kompatibel saat mengunci toolchain. [Persyaratan Next.js](https://nextjs.org/docs/app/getting-started/installation) · [Dukungan Node.js di Vercel](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) |
| Versi paket | Sebelum instalasi, verifikasi dan catat versi persis Next.js/React, TypeScript, Tailwind dan CLI shadcn/ui, Supabase CLI/SDK/SSR, Vitest, serta Playwright untuk Fase 1. Verifikasi pustaka QR, grafik, dan XLSX saat fase yang memakainya disiapkan. |
| Git | Git `2.49.0.windows.1`, branch `main`, tanpa commit dan remote. Periksa kembali status sebelum scaffold agar dokumen yang sudah ada tidak tertimpa. |
| Supabase lokal | Docker CLI lokal versi `28.1.1` terdeteksi. Pemeriksaan daemon dari sesi audit gagal dan perintah `supabase` belum ditemukan di PATH. Ulangi pemeriksaan Docker sebelum menyiapkan Supabase lokal. Jika daemon tetap tidak tersedia, lanjutkan bagian setup yang independen dan catat pemeriksaan database yang masih tertunda. [Panduan Supabase lokal](https://supabase.com/docs/guides/local-development) |

### Urutan pengerjaan dan pemeriksaan

| Langkah | Hasil yang dibawa ke review | Bukti selesai |
| --- | --- | --- |
| **1. Kunci tooling (`O-15`)** | Versi yang dipilih, kompatibilitas lokal dan hosting, serta tempat pin versi. File yang direncanakan mencakup `package.json` dan `package-lock.json`. | Matriks versi terdokumentasi sebelum instalasi. Instalasi dari lockfile dapat diulang. |
| **2. Siapkan fondasi aplikasi (`ADR-01`, `ADR-02`, `ADR-08`, `ADR-09`)** | Satu Next.js App Router dengan TypeScript strict, Tailwind, shadcn/ui, lint, Vitest, Playwright, serta contoh environment berisi placeholder. Gunakan `src/app`, `src/components`, dan `tests` sesuai kebutuhan awal. | Server pengembangan berjalan, lint dan typecheck lulus, build produksi lokal berhasil, serta setidaknya satu tes dasar unit dan satu tes pemuatan halaman lulus. |
| **3. Siapkan batas akses data (`ADR-03`–`ADR-05`, `NFR-04`, `NFR-08`)** | Supabase pengembangan terisolasi, `supabase/migrations`, tipe database, dan pemisahan klien browser/server. Migrasi awal terbatas pada fondasi yang sudah disepakati. Detail domain dan kebijakan bisnis dimasukkan bersama fase yang membutuhkannya. | Migrasi berhasil diterapkan dari database kosong. Tes akses membuktikan tabel privat tidak dapat dibaca langsung oleh pengguna anonim dan operasi yang dibuka hanya dapat dipanggil sesuai izin. Pemeriksaan berjalan dengan data sintetis. |
| **4. Review visual V3 (`O-02`, `NFR-01`, `NFR-07`)** | Preview kerangka halaman publik, peserta, admin, dan layar petugas/juri. Landasan visual mengikuti poster ekspedisi Indonesia, warna teal/cream dengan aksen merah dan kuning, serta Space Grotesk dan Inter. | Review tampilan ponsel dan desktop, keyboard, indikator fokus, kontras, dan reduced motion. Catat umpan balik pemilik proyek sebelum mengunci design system. |

### Batas fase dan cara pemulihan

Fase 1 berakhir pada demo fondasi. Event publik yang memakai data nyata, akun dan registrasi peserta, penerbitan QR, tim, check-in, penilaian, dan deployment mengikuti fase masing-masing. Kredensial produksi serta data peserta asli berada di luar lingkungan pengembangan.

Simpan baseline perubahan sebelum scaffold. Jika generator menghasilkan aturan agen atau dokumentasi tambahan yang bertabrakan, pertahankan dokumen milik proyek dan review diff. Jalankan migrasi awal pada database pengembangan terisolasi. Bila gagal, perbaiki migrasi dan ulangi verifikasi pada instance uji kosong.

**Titik persetujuan berikutnya** — Pelaksanaan Fase 5. Konfirmasi SOP identitas dan fallback check-in, jendela kehadiran, serta kewenangan koreksi sebelum bagian yang bergantung padanya.
