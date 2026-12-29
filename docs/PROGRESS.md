# UNITERA — Progress

## M0 — Dokumentasi dan repository setup

**Status** — Implementasi dan verifikasi M0 selesai. Dokumen siap ditinjau. Cakupan meliputi dokumen yang terdaftar di [README](../README.md), aturan kerja di [AGENTS.md](../AGENTS.md), serta [.gitignore](../.gitignore). [Project Knowledge](UNITERA_PROJECT_KNOWLEDGE.md) tetap menjadi konteks awal.

## Verifikasi

| Pemeriksaan | Hasil |
| --- | --- |
| `node --version` | `v22.16.0` |
| `npm.cmd --version` | `10.9.2`. PowerShell memblokir `npm.ps1` untuk perintah `npm`. |
| `git --version` | `2.49.0.windows.1` |
| Inventaris dan tautan | 12 file baru, termasuk 11 dokumen Markdown. Seluruh 76 tautan relatif diperiksa, termasuk kapitalisasi target. |
| Konsistensi | 12 ID requirement, 15 ID pertanyaan terbuka, dan 12 ID milestone terverifikasi. Batas poin empat misi dan totalnya sesuai baseline. |
| Integritas konteks awal | Hash SHA-256 project knowledge sebelum dan sesudah perubahan identik. |
| `git check-ignore --no-index --stdin` | 35 contoh file lokal dan artefak diabaikan. 14 contoh file yang seharusnya dapat dilacak tetap terlihat, termasuk template environment, migrasi, dan konfigurasi Supabase. |
| `git status --short --branch --untracked-files=all` | Branch `main` tanpa commit. Kedua belas file baru dan project knowledge berstatus *untracked*. Index kosong dan remote belum dikonfigurasi. |

Pemeriksaan build dan tes aplikasi dijadwalkan setelah tooling tersedia. M0 hanya mencakup dokumen dan konfigurasi ignore.

## Keputusan dan pekerjaan berikutnya

- [Decisions](DECISIONS.md) menyimpan pertanyaan terbuka, termasuk PRD asli dan mockup, aturan bisnis, serta pilihan package manager dan versi proyek. Pertanyaan itu menjadi dependensi untuk pekerjaan terkait.
- Saat M0 ditutup, review mengikuti acceptance criteria di [Development Roadmap](DEVELOPMENT_ROADMAP.md). Commit awal ditunda.

## Fase 1 — Fondasi teknis dan pratinjau V3

Pemilik proyek menyetujui Fase 1. Lingkupnya mengikuti [Rencana Implementasi](IMPLEMENTATION_PLAN.md) dan [PRD lengkap v2.0](UNITERA-PRD-COMPLETE.md).

- Aplikasi App Router, TypeScript strict, Tailwind CSS, komponen awal shadcn/ui, konfigurasi Vitest dan Playwright, serta lockfile tersedia. Node.js `22.16.0` dan npm `10.9.2` digunakan untuk verifikasi. Next.js `16.5.3`, React `19.3.1`, dan Supabase CLI `3.7.0` dipin. ESLint `9.39.5` dipakai karena plugin React, import, dan aksesibilitas dari konfigurasi Next.js ini belum menerima ESLint 10 sebagai peer dependency.
- Pratinjau V3 mencakup halaman publik dan empat tampilan peran tanpa data peserta. Pemilik proyek menyetujui arah visual dan kerangka UI sebagai dasar fase berikutnya (`O-02`). Aset final ditinjau saat konten acara siap. Rute pratinjau tertutup pada build produksi secara default.
- Konfigurasi Supabase lokal, migrasi skema internal dan API, adaptor klien browser/server, serta tes batas akses tersedia. Domain autentikasi dan data acara menyusul di Fase 2.

### Hasil verifikasi

| Pemeriksaan | Hasil |
| --- | --- |
| Lint, typecheck, dan build | Lulus. Build menghasilkan halaman publik dan rute pratinjau per peran. |
| Vitest | 3 tes konfigurasi Supabase lulus. |
| Chromium | 2 skenario lulus, meliputi navigasi keyboard, tautan antartampilan, rute yang tidak dikenal, layout pada lebar 360 px, dan reduced motion. Halaman publik desktop dan ponsel serta panel admin juga dirender untuk review visual. |
| Migrasi PostgreSQL | Migrasi lulus pada instance PostgreSQL 17 baru dan terisolasi. Sebelas pemeriksaan skema dan privilege lulus. pgTAP tidak tersedia pada instalasi PostgreSQL Windows ini, sehingga pemeriksaan ekuivalen dijalankan langsung melalui SQL. Instance sementara sudah dihentikan. |
| Supabase lokal | Aktif melalui runtime native di distro WSL `UniteraDev` pada drive D. Docker Desktop bermasalah karena penyimpanannya menjadi hanya-baca dan drive C kehabisan ruang. Container proyek lain tidak diubah. |
| pgTAP dan Data API | 11 tes pgTAP lulus di database Supabase. Dua tes HTTP lulus dari Windows menggunakan publishable key lokal. Skema `api` tersedia dan permintaan terhadap `unitera_private` ditolak. |
| Tipe database | `src/types/database.generated.ts` dihasilkan dari skema `api` pada instance Supabase yang sama, lalu digunakan oleh klien browser dan server. |

**Status — Fase 1 selesai.** Verifikasi teknis Supabase dan review pemilik proyek untuk arah visual V3 telah selesai. Aset final tetap mengikuti kesiapan konten acara. Fase 2 menunggu persetujuan untuk dimulai.

### Ilustrasi pratinjau

Ilustrasi kampanye dibuat melalui tool bawaan ImageGen dan dikonversi menjadi [WebP](../public/images/unitera-expedition.webp) untuk pratinjau. Aset final tetap mengikuti review desain.

> Use case: illustration-story. Create a single wide cinematic 3:2 editorial poster illustration asset for UNITERA, a corporate team-building event in Indonesia, as a V3 design review hero backdrop. Indonesian volcanic mountains and layered tropical rice terraces at dawn, a warm round sun, two small groups of Indonesian adult colleagues in casual hiking-inspired clothing on the left and right foreground terraces suggesting collaboration, small expedition flag, tropical foliage framing edges. Vintage modern screen-printed travel poster, considered illustrated texture, clean large graphic silhouettes, deep teal #073D46, warm ivory #FFF5DD, muted red #D83B18, golden yellow #FFC347. Keep the central upper sky mostly empty warm cream for an HTML wordmark overlay. Rich landscape across the lower half and at the outer edges, legible if the central landscape is cropped on mobile. No text, letters, logo, watermark or pseudo lettering.

## Fase 2 — Event publik, akun, dan registrasi

**Status — Fase 2 selesai di lingkungan pengembangan lokal.** Pemilik proyek menyetujui pengerjaan fase ini. Seluruh verifikasi menggunakan akun dan acara sintetis.

- Admin berwenang dapat menyimpan draf, mengatur acara dan departemen, memublikasikan acara, serta menutup pendaftaran. Pengaturan dan publikasi memeriksa versi. Hanya event terbit yang tampil pada halaman dan API publik. Kuota dihitung dari peserta approved.
- Akun memakai Supabase Auth untuk verifikasi email, login, pemulihan kata sandi, dan perubahan email yang diverifikasi. Peserta mengisi dan meninjau form sebelum submit, melihat status `PENDING`, dan dapat memperbarui kontak yang diizinkan.
- Database memeriksa identitas Auth, periode, departemen, persetujuan, kepemilikan, dan duplikasi. Peran petugas atau juri diaktifkan setelah akun terverifikasi menerima undangan. Pencabutan akses berlaku pada sesi yang sudah ada.
- Hasil verifikasi mencakup 42 tes pgTAP, 2 tes HTTP Data API, 3 tes unit, lint, typecheck, build, dan pengujian browser. Simulasi browser membuktikan bahwa draf tetap privat, email verifikasi dan pemulihan sampai ke Mailpit, registrasi menjadi `PENDING`, serta undangan juri dapat diaktifkan dan dicabut. Dua pengiriman serentak dengan nomor pekerja sama menghasilkan satu pendaftaran, dan retry mempertahankan nomor pendaftaran awal.
- Acara **UNITERA Simulasi Fase 2** tersedia di preview lokal. Format ID dan nomor kontak resmi, roster HR, isi consent, domain email organisasi, dan SMTP produksi masih menunggu konfirmasi. Fase 3 mencakup review kelayakan, persetujuan, daftar tunggu, dan QR pass.

## Fase 3 — Review admin, antrean, dan QR pass

**Status — Fase 3 selesai di pengembangan lokal.**

- Admin berwenang dapat mencari, memfilter, membaca detail dan waktu pendaftaran, meninjau kelayakan, menolak dengan alasan, mempromosikan kandidat FIFO, membatalkan pendaftaran, serta mengatur batas review. Ringkasan membedakan slot terkonfirmasi dari pendaftar yang masih diproses.
- Approval dan penerbitan tiket memakai transaksi yang sama. Batas kuota, versi data, dan idempotensi diperiksa di database. Persetujuan pemilik proyek mendahulukan kandidat FIFO aktif dan terverifikasi. Pengecualian akun yang dilewati saat promosi tercatat dalam audit.
- Peserta approved dapat melihat QR pass pribadi tanpa menunggu tim atau jadwal. QR dirender server memakai paket `qrcode` yang dipin. Token unik berada di skema privat, dan respons gambar hanya tersedia bagi pemilik tiket aktif. Pembatalan mencabut tiket aktif.
- **72 tes pgTAP lulus**, termasuk rollback approval ketika pembuatan tiket gagal, FIFO, akses, dan audit. Skenario nyata dengan dua admin dari posisi 199/200 menghasilkan 200 peserta approved, satu waitlist, dan 200 tiket aktif. Percobaan ulang mempertahankan hasil awal. Pengujian browser mencakup pencarian admin, approval, QR ponsel pemilik, penolakan akses dari akun lain, dan pencabutan tiket selama sesi peserta masih aktif.
- Pengujian memakai data sintetis. Konfigurasi cutoff sebenarnya, masa berlaku atau penerbitan ulang tiket, dan SOP check-in perlu dikonfirmasi pada persiapan operasional. Penetapan tim dan jadwal berada di Fase 4. Pemindaian dan konfirmasi kehadiran berada di Fase 5.

## Fase 4 — Tim, misi, dan jadwal

**Status — Fase 4 selesai di pengembangan lokal.**

- Generator menggunakan pendaftar approved dengan akun aktif dan terverifikasi. Metode seimbang mendahulukan pemerataan departemen. Metode acak dan seimbang dapat mengulang susunan dengan seed yang sama. Admin meninjau komposisi, memindahkan atau menukar anggota, mengatur nama, warna, dan ketua, lalu memublikasikan seluruh roster secara atomik.
- PostgreSQL memeriksa versi, perubahan daftar peserta layak, keanggotaan tunggal, ketua, dan ukuran tim 4–5 orang. Penggantian draf memerlukan konfirmasi. Perubahan roster terbit memerlukan alasan dan audit. Roster dikunci setelah jadwal valid terbit, lalu review yang dapat mengubah anggotanya ditutup.
- Admin mengonfigurasi empat misi, membuat rotasi otomatis atau sesi manual, dan menugaskan satu juri utama per tim per misi. Publikasi memeriksa cakupan, jendela acara, kapasitas arena, benturan, dan jeda tim. Draf revisi disimpan terpisah dan peserta serta juri melihat penanda setelah revisi diterbitkan.
- Peserta melihat anggota tim dan jadwalnya sendiri melalui `/participant/team` dan `/participant/schedule`. Juri melihat penugasan sendiri di `/judge`. Jadwal publik hanya memuat misi, jam, serta arena. Halaman admin memakai Server Actions yang memanggil RPC Supabase berotorisasi. Rute GET terpisah tersedia bagi peserta, juri, dan publik.
- PostgreSQL **118 tes pgTAP**, Vitest **17 tes**, dan **2 tes HTTP Data API** lulus. Tes mencakup 197 peserta, jumlah yang tidak bisa dibagi, seed yang dapat diulang, roster usang, batas akses, benturan, kapasitas, publikasi, revisi, serta penguncian roster. Lint, typecheck, dan build produksi lokal lulus.
- Simulasi Playwright di Supabase QA terisolasi menuntaskan login admin, pembuatan dan publikasi tim, konfigurasi misi, penjadwalan otomatis, publikasi, dan lock roster. Tampilan jadwal peserta diuji pada lebar 360 piksel. Tes juga mencakup jadwal publik, penugasan juri sendiri, dan penolakan akses akun tanpa peran juri.
- [O-07–O-09 di PRD lengkap](UNITERA-PRD-COMPLETE.md) masih membutuhkan keputusan operasional sebelum acara riil. Panitia perlu mengesahkan preferensi fairness, penggantian atau pengecualian setelah lock, kapasitas dan jadwal venue, jumlah juri, serta rubrik terukur. Implementasi memakai baseline 4–5 orang dan rotasi 20 menit dengan jeda awal 5 menit yang dapat dikonfigurasi. Scanner dan penilaian mengikuti fase masing-masing.

## Desain V4 — D1 Fondasi visual

Pratinjau tersedia di `/preview/v4` saat desain preview aktif. Isinya mencakup Union Mark, versi logo bertumpuk dan horizontal, uji ukuran simbol 16/24/32 px, studi Union Assembly 2D, warna Paper/Forest/Citron, empat motif misi, dua font, dan contoh komponen peserta serta panitia. Sumber arah visual ada di [spesifikasi V4](UNITERA-MASTER-UI-UX-MOTION-SPEC.md).

| Aset | Sumber, penggunaan, dan ukuran |
| --- | --- |
| [Union Mark](../public/brand/union-mark.svg) dan [motif misi](../src/components/brand/union-mark.tsx) | Vektor orisinal yang mengikuti brief UNITERA. Simbol dekoratif disembunyikan dari pembaca layar ketika nama sudah tertulis. Lockup dan bentuk mark masuk review pemilik proyek. |
| [Bricolage Grotesque](../public/fonts/v4/bricolage-grotesque-OFL.txt) | Fontsource variable 5.3.2, subset Latin normal, 41.248 byte, SIL OFL 1.1. [Sumber font](https://fontsource.org/fonts/bricolage-grotesque) |
| [Source Sans 3](../public/fonts/v4/source-sans-3-OFL.txt) | Fontsource variable 5.3.2, subset Latin normal, 28.872 byte, SIL OFL 1.1. [Sumber font](https://fontsource.org/fonts/source-sans-3) |

UI/UX Pro Max dipakai untuk memeriksa hierarki hero dan fokus. Layout yang asimetris serta satu aksi utama dipertahankan, sementara warna dan font mengikuti V4. Review Baseline UI dan aksesibilitas diterapkan pada label formulir, tautan lewati konten, fokus keyboard, status berteks, target sentuh, dan reflow. Tiket menggunakan label sintetis dan area QR tanpa kode aktif.

Lint, typecheck, build, 17 tes unit, dan 4 tes Playwright lulus. Chromium memverifikasi kedua font dimuat, halaman tidak meluber pada 320/390/768/1440 px, ukuran teks dasar 200% pada 320 px, serta fokus dan disclosure yang bisa dipakai dengan keyboard. Sebelas pasangan kontras dihitung dari token yang dirender. Hasil ini mencakup pratinjau D1 di Chromium lokal.

**Status D1 — siap ditinjau pemilik proyek.** Review mencakup lockup, warna, tipografi, dan bentuk modul. D2 adalah tahap penerapan fondasi pada halaman publik, dan D3 adalah tahap GSAP dan Three.js.

## Desain V4 — D2 Situs publik

Beranda, detail acara, misi, dan agenda telah memakai identitas V4. Tautan publik memakai event yang sudah terbit. Agenda membaca proyeksi jadwal publik yang hanya memuat misi, waktu, dan arena. Halaman hasil menampilkan keadaan belum tersedia sampai data resmi tersedia pada fase penilaian dan publikasi hasil.

### Kritik visual mandiri

- **Percobaan awal ditolak.** Judul di kiri dan diagram kecil di dalam kartu di kanan membagi fokus menjadi dua. Komposisinya bisa dipakai ulang untuk situs produk. Hero dibuat ulang sebagai poster Forest satu bidang dengan judul Bricolage dan Union Assembly yang memakai inlay untuk membedakan empat misi.
- **Percobaan kedua direvisi.** Bagian akhir judul menimpa modul lilac pada ukuran desktop dan modul citron terlalu dekat dengan garis tanggal di ponsel. Ilustrasi diukur ulang untuk meninggalkan ruang di belakang judul dan sebelum garis agenda. Data acara tetap berada dekat aksi dan pembaca tidak perlu menunggu gambar untuk menemukan CTA.
- **Transisi cerita ditata ulang.** Tiga logo yang saling bertumpuk di bagian Tentang diganti oleh ilustrasi empat jalur yang mengarah ke satu simpul. Setiap bagian kini memiliki tujuan visual yang dapat dijelaskan melalui cerita lintas divisi.
- **Referensi.** OFFF menjadi rujukan untuk menyatukan identitas dengan program. Awwwards Amsterdam menjadi rujukan untuk membangun suasana acara tanpa menyulitkan navigasi program. 121 Festival menjadi rujukan untuk menjadikan tipografi sebagai struktur poster. Aset dan komposisi UNITERA dibuat khusus untuk empat misi. [OFFF](https://www.ofirdesign.com/work/offf) · [Awwwards Amsterdam](https://www.nk.studio/work/awwwards-conf-amsterdam) · [121 Festival](https://jackbarrueto.com/selected-projects/121-festival)

Poster hero dibuat dengan [sumber adegan Blender](../scripts/design/render-union-poster.py), dengan [versi desktop](../public/brand/union-assembly-desktop.webp) dan [versi mobile](../public/brand/union-assembly-mobile.webp). [Kartu berbagi](../public/brand/unitera-share.png) berukuran 1200 × 630 memakai Union Mark dan font V4. Area yang menunggu foto penyelenggara menggunakan grafis orisinal. Aturan dan pemeriksaan sebelum preview dicatat di [UI/UX Guidelines](UI_UX_GUIDELINES.md#syarat-desain-kampanye-v4-sebelum-preview).

API publik menambah `registrationPhase` agar beranda dapat membedakan periode mendatang, pembukaan, penutupan, dan acara berlangsung. Ketika kuota konfirmasi penuh, pengajuan mengikuti alur pemeriksaan registrasi yang sudah berlaku. Pengaturan indeks tetap `noindex` untuk situs internal. URL sosial untuk produksi mengikuti domain yang disahkan.

Chromium memeriksa poster pada 320, 390, 768, 1024, dan 1440 px tanpa JavaScript. Aksi utama terlihat di viewport, halaman tidak meluber, dan gambar hero tidak menimpa judul. Pembesaran ukuran teks dasar 200% dan navigasi lewati konten diperiksa pada lebar 320 px. Beranda, detail acara, misi, agenda, dan keadaan hasil belum tersedia diperiksa menggunakan acara simulasi lokal.

**Status D2 — siap ditinjau pemilik proyek.** GSAP dan Three.js interaktif masuk D3 setelah desain D2 direview.

## Desain V4 — D3 Motion kampanye

- Hero mempertahankan komposisi poster D2. GSAP membuka judul per baris dan memberi gerak singkat pada poster, teks pendukung, serta panah CTA. Konten dan aksi utama tersedia sejak HTML pertama. Jika pemuatan terlambat, hero langsung bertahan pada pose akhir.
- Pada galeri misi, satu scene Three.js mengikuti scroll vertikal. Biru berbelok, terracotta turun dan menyusun, citron berpindah dalam dua ketukan, dan lilac bergerak mendekat. Posisi dan rotasi kembali ke pose yang sama saat scroll dibalik. Empat modul membentuk Union Mark di akhir, lalu motif tersebut kembali muncul pada penutup.
- Tautan misi tetap berupa tautan biasa yang bisa dipakai lewat keyboard atau sentuhan. Cursor tambahan hanya muncul di area karya saat mouse digunakan. Animasi singkat lainnya mencakup pergantian header, artwork parallax, garis alur pendaftaran, fakta acara, dan FAQ. Alur formulir, dialog operasional, serta penanganan respons server mengikuti fase layar terkait.
- Scene memakai satu renderer, dimuat mendekati viewport, dan menjadwalkan frame saat tampilan perlu diperbarui. Jika konteks WebGL hilang atau koneksi memakai mode hemat data, galeri memakai urutan pose vektor. Reduced motion langsung menampilkan mark yang sudah tersusun. Pembersihan mengikuti siklus hidup animasi React dan renderer. [GSAP dan React](https://gsap.com/resources/React/) · [Three.js](https://threejs.org/docs/)

### Kritik visual dan pengukuran lokal

Render awal di ponsel memperlihatkan tepi modul bergerigi dan komposisi terlalu kecil. Penyaringan tepi diaktifkan sejak renderer dibuat dan kamera diperketat. Ketika teks diperbesar, panel navigasi misi mengikuti alur halaman jika panel yang menempel mengambil terlalu banyak ruang. Transisi ke vektor setelah kehilangan konteks diganti menjadi perpindahan langsung untuk menghindari kilatan kanvas kosong.

Chromium lokal dengan software WebGL memeriksa tujuh pose pada desktop 1440 px dan ponsel emulasi 390 px, scroll maju-mundur, kehilangan konteks, perubahan reduced motion saat halaman aktif, dan 10 perpindahan beranda–login. Maksimum satu konteks aktif terukur. Scene mencatat 15 draw calls, 368 segitiga desktop, dan 272 segitiga mobile. Pada sampel 45 frame saat scroll terkontrol, median dan p95 interval frame sekitar 17 ms. JavaScript terkompresi yang terukur sebelum galeri sekitar 201 KB, dengan sekitar 144 KB tambahan untuk scene yang dimuat setelahnya. Angka ini berasal dari build lokal dan software WebGL. Pengujian GPU Android/iOS fisik dan Web Vitals produksi masih terbuka.

**Status D3 — siap ditinjau pemilik proyek.** Tampilan akun dan portal peserta berada pada D4.

Lint, build dengan pemeriksaan tipe, 22 tes unit, dan 7 tes Playwright lulus. Pada inspeksi tambahan di 320 px dengan teks dasar 200% dan reduced motion, header dan daftar misi mengikuti alur halaman. Tautan lewati konten tetap memindahkan fokus ke konten utama.

## Desain V4 — D4 Akun dan portal peserta

- Login, pembuatan akun, verifikasi, dan pemulihan akun menggunakan identitas Forest dan Chalk serta Union Mark. Registrasi memisahkan tahap data dari pemeriksaan dan persetujuan ketentuan. Jika peserta kembali dari tahap pemeriksaan, isian dipertahankan.
- Beranda peserta memprioritaskan status pendaftaran atau tiket sesuai respons server. Portal menyediakan detail pendaftaran, profil, tim terpublikasi, agenda, dan misi. Peringkat dan pengumuman menampilkan keadaan kosong selama datanya belum tersedia.
- Tiket pribadi mempertahankan nomor manual dan menempatkan QR di bidang putih yang stabil. Halaman pratinjau menggunakan contoh yang tidak dapat dipindai.

### Kritik visual dan verifikasi

Pada render awal ponsel, header meregang dan kontrol kata sandi turun ke baris terpisah. Tinggi header kini mengikuti isi dan kontrol ditempatkan sejajar dengan kolomnya. Area putih QR dipisahkan dari motif Union Mark agar artefak visual berada di luar area pindai. Login dan contoh tiket diperiksa di Chromium pada 320, 390, dan 1440 px tanpa luapan horizontal.

Dalam Supabase QA lokal, akun sintetis terverifikasi berhasil masuk, meninjau dan mengirim registrasi dengan nol di depan nomor pekerja. Peserta berstatus menunggu belum bisa membuka tiket. Setelah disetujui, pemilik menerima PNG QR yang tidak disimpan dalam cache. Setelah registrasi dibatalkan, QR tidak ditampilkan dan URL-nya mengembalikan 404. Tanpa sesi, URL QR mengembalikan 401.

Lint, build dengan pemeriksaan tipe, 22 tes unit, dan 9 tes Playwright lulus. Dua tes baru melindungi penggunaan kontrol kata sandi lewat keyboard di ponsel, pengalihan pengunjung tanpa sesi dari rute tiket, dan pemisahan tiket pribadi dari contoh publik.

**Status D4 — siap ditinjau secara lokal.** Kamera/perangkat fisik, pengantaran email verifikasi, dan matriks lengkap status masih perlu diuji. Tampilan yang bergantung pada kehadiran, skor resmi, urutan peringkat, dan isi pengumuman menunggu sumber data terkait. Animasi masuk merek dan dekorasi tiket sudah tersedia; cakupan katalog M21–M30 masih parsial. D5 mencakup antarmuka operasional admin, petugas check-in, dan juri.

## Desain V4 — D5 Antarmuka operasional

- Halaman admin untuk acara, pemeriksaan pendaftaran, tim, misi, jadwal, dan pengelolaan staf memakai shell Forest dan Chalk. Daftar pendaftaran memakai tabel semantik, filter, dan paginasi server yang sudah tersedia. Konfirmasi penolakan, pembatalan, perubahan status acara, dan pencabutan akses staf memakai dialog dengan pilihan aman mendapat fokus pertama.
- Portal juri menampilkan sesi terpublikasi dari penugasan resmi, dengan identitas misi dan waktu pada zona acara.
- Pratinjau petugas mensimulasikan pemindaian, pencarian manual, tiket dicabut, serta pengulangan setelah konfirmasi. Pemindaian dan konfirmasi ditampilkan sebagai langkah terpisah. Pratinjau juri memeragakan perhitungan Brain Blitz dan membedakan nilai nol dari isian kosong. Simulasi diberi label dan tidak menyimpan data acara.

### Kritik visual dan verifikasi

Render awal tabel di ponsel memenggal nama departemen dan menaruh waktu di luar tampilan. Format dua kolom mempertahankan nama, nomor, departemen, status, dan waktu dalam satu baris peserta. Ruang kosong yang mendorong kontrol check-in ke bawah dikurangi, dan waktu sesi pada hari yang sama menampilkan tanggal sekali. Render diperiksa pada 320, 390, 768, dan 1440 px.

Build dengan pemeriksaan tipe, lint, 22 tes unit, dan 13 tes Playwright lulus. Tes browser mencakup tabel admin di ponsel, konfirmasi terpisah dan tiket duplikat/dicabut pada simulasi check-in, nilai nol dan validasi rentang pada simulasi juri, serta pengalihan pengunjung tanpa sesi dari halaman operasional.

Supabase QA terisolasi memverifikasi fokus awal dialog, pemulihan fokus setelah Escape, penyimpanan penolakan, dan akses admin ke tim serta jadwal. Akun juri melihat tim yang ditugaskan kepadanya dan tidak melihat tim juri lain. Rute pemeriksaan admin menolak akun juri dan rute juri menolak akun peserta.

Login mengarahkan akun dengan satu area operasional tersedia ke panel admin atau juri. Akun dengan beberapa area atau undangan yang belum selesai dapat memilih tindakan dari bagian Akses operasional di portal akun. Peserta tetap masuk ke portal peserta.

**Status D5 — siap ditinjau secara lokal dengan cakupan parsial.** Check-in langsung, riwayat kehadiran, draf dan finalisasi nilai, serta halaman operasional yang bergantung pada klasemen, pengumuman, ekspor, dan audit masih menunggu implementasi fase produk terkait. Uji kamera fisik tetap terbuka.

## Desain V4 — D6 Audit dan perapihan

- Axe menemukan nama tombol kata sandi yang tidak memuat label visual, halaman 404 tanpa landmark utama, dan lompatan tingkat heading di editor misi admin. Nama tombol kini mengikuti label tindakan, 404 memakai shell UNITERA dengan tautan lewati konten, dan total rubrik ditampilkan sebagai teks di dalam fieldset yang sudah berlabel.
- Judul halaman akun, peserta, admin, dan juri kini mengikuti isi rute. Metadata induk memberi `noindex, nofollow` sesuai kebijakan acara internal. URL kanonis dan Open Graph cocok pada beranda, gambar berbagi 1200 × 630 dan ikon Apple 180 × 180 berhasil dimuat lokal. Halaman gagal muat menyediakan muat ulang dan tautan beranda.
- Animasi intro sekarang memeriksa keberadaan penanda saat media query berubah. Renderer melewatkan frame ketika progres tetap dan pelepasan resource idempoten. Dalam dua putaran pengujian masing-masing 10 dan 20 perpindahan beranda–login di Chromium software WebGL, maksimum satu konteks aktif dan semua konteks dilepas setelah meninggalkan beranda. Heap JavaScript setelah GC pada putaran kedua tercatat 7,59 MB di perpindahan ke-2, 9,10 MB di ke-10, dan 9,66 MB di ke-20. Pengukuran ini mencakup cache navigasi dan belum membuktikan bahwa heap stabil dalam sesi panjang.

### Pengukuran lokal

Tiga pemuatan build produksi lokal pada viewport 390 px, CPU 4× lebih lambat, latensi 100 ms dan unduh 1,6 Mbps menghasilkan LCP 1,24–2,07 detik dan CLS 0,0016–0,0029. Beranda memuat sekitar 206 KiB JavaScript terkompresi, 68,5 KiB font, dan poster seluler 14,6 KiB. Scene memuat sekitar 145 KiB tambahan saat diperlukan dan mencatat 15 draw calls serta 272 segitiga pada percobaan mobile.

Lima belas rute publik dan pratinjau lulus pemeriksaan axe pada 320 dan 1440 px. Sembilan rute yang memerlukan sesi juga diperiksa pada 320 px dengan akun demo. Pemeriksaan ulang mencakup editor misi yang dibuka, kata sandi yang ditampilkan, kesalahan pengisian skor, dan hasil simulasi check-in. Enam layar representatif tetap muat pada lebar 320 px dengan ukuran teks dasar 200%. Sembilan pasangan token teks/status yang dihitung memiliki rasio kontras 5,78:1–13,86:1. Uji keyboard mencakup skip link, kata sandi, dan akses ke konten 404.

Build dengan pemeriksaan tipe, lint, 22 tes unit, dan 14 tes Playwright lulus.

**Status D6 — siap ditinjau secara lokal.** Uji pembaca layar manual, perangkat fisik, Web Vitals lapangan termasuk INP, kartu berbagi pada domain publik, dan operasi yang masih berupa simulasi tetap terbuka. D7 mencakup peninjauan hasil dan persetujuan rilis.

## Desain V4 — D7 Review akhir

[Catatan review kandidat](DESIGN_RELEASE_REVIEW.md) menautkan preview, paket bukti, hasil verifikasi, dan pekerjaan yang masih terbuka. Bukti mencakup 36 tangkapan layar dan dua rekaman motion dari build produksi lokal. Build dengan pemeriksaan tipe, lint, 22 tes unit, 14 tes Playwright, dan 2 tes integrasi Data API lulus.

**Status D7 — paket review tersedia, menunggu persetujuan pemilik proyek.** Keputusan deploy mengikuti penyelesaian fase produk dan pemeriksaan lingkungan rilis.

## Creative Playground ? revisi V4

Palet terbaru mengikuti [keputusan pemilik](DECISIONS.md#creative-playground--24-desember-2026). Rute aplikasi, hak akses, dan keputusan registrasi tetap. [Pedoman UI](UI_UX_GUIDELINES.md#creative-playground) mencatat cara memperbarui aset dari token yang sama.

### Kritik dan revisi visual

- Poster lama menempatkan modul jauh dari cerita tim. Ilustrasi orisinal dua tangan kini mengapit empat modul Blender, lalu melepasnya saat scroll. Di bagian kerja sama, tangan kembali bertemu. Di ponsel, bingkai oval menampung potongan lengan secara sengaja. Pada layar pendek, aksi mendahului artwork.
- Versi awal terlalu rapat dan memisahkan kata terakhir judul. Tiga baris judul kini terbaca pada delapan lebar normal. Navigasi dapat turun baris saat teks 200% sehingga wordmark tetap utuh.
- Setiap misi mendapat motif dan gerak sendiri. Agenda tampil sebagai tiket Amber dan FAQ memakai kontrol buka tutup native. Pendaftaran, status dan QR mengikuti data server. QR tidak ikut bergerak.
- Pergantian ukuran layar sempat menghilangkan konteks WebGL. Renderer kini dapat memakai ulang canvas. Posisi scroll tautan desktop disamakan dengan pusat misi agar kartu, penanda dan pose 3D tidak berbeda. Keempat tautan diuji di 1440 dan 390 px.
- Riset mengacu pada uraian [Outcrowd](https://dribbble.com/shots/26906421-Hero-Section-for-Payment-Platform) untuk hierarki aksi, [OFFF](https://wearecollins.com/story/offf/) untuk gerak menyebar dan menyatu, serta [KIKK](https://dogstudio.co/cases/kikk-festival-2016/) untuk kesinambungan satu motif acara. Aset dibuat di proyek.

### Verifikasi lokal

- Rasio putih pada Violet 6,40:1. Deep Ink pada Pink 10,55:1, Amber 8,60:1, Mint 9,19:1 dan Cream 14,29:1.
- Pemeriksaan visual beranda pada 320, 375, 390, 412, 768, 1024, 1440 dan 1920 px. Axe di 11 rute publik dan preview pada 320 dan 1440 px. Pemeriksaan tambahan pada 320 px dengan ukuran teks dasar 200%.
- Rekaman Chromium lokal [desktop](../playwright/.cache/playground/desktop.webm) dan [ponsel](../playwright/.cache/playground/mobile.webm) memakai software WebGL dan acara simulasi. Bukti disimpan lokal di area Git yang diabaikan.
- Lint, build produksi dengan pemeriksaan tipe, 22 tes unit dan 16 tes Playwright lulus. Axe tidak melaporkan pelanggaran otomatis pada 22 kombinasi rute dan ukuran di atas. Kedua video diuji putar di Chromium.
- Uji pembaca layar manual, pengukuran lapangan dan perangkat fisik masih terbuka. Persetujuan visual akhir dan deployment tetap menunggu pemilik.

## Creative Playground ? pembuka, sorotan misi, dan login

Empat bagian Union Mark berkumpul sebelum tirai Violet dan Amber membuka hero. Ilustrasi hero bergerak ringan selama terlihat dan memiliki kontrol jeda. Gerak mengikuti scroll memakai jarak dan sudut yang lebih kecil. Navbar tetap memakai pengguliran bawaan dan memberi tanda pada bagian aktif.

Empat kartu ilustrasi memakai urutan scroll dua arah dan menampilkan satu penjelasan pada satu waktu. Pengguna juga dapat memilih dengan klik, sentuh, tombol panah, atau keyboard. Mode gerak dikurangi menggunakan pilihan manual. Halaman detail mempertahankan semua deskripsi. Arah kartu berasal dari [Abron Studio](https://dribbble.com/shots/27729352-UI-Card-Animation). Login memakai poster UNITERA di sebelah formulir. Pada ponsel, formulir mendapat prioritas.

## Creative Playground ? revisi sorotan misi dan login

Pembuka berdurasi 2,32 detik. Pada beranda, kartu aktif maju ke tengah dan deskripsinya tampil di samping pada desktop atau di bawah pada ponsel. Scroll menentukan urutan. Pilihan manual menuju posisi scroll misi yang sama agar penanda, kartu dan tautan tidak bertentangan. Preferensi gerak dikurangi tetap memakai pilihan langsung.

Login memakai panel Violet penuh dengan poster UNITERA, bidang Pink dan formulir Cream. Pada ponsel poster dipadatkan menjadi header di atas formulir.

### Penyempurnaan 25 Desember

Poster login memakai susunan dengan ruang terpisah untuk judul, ilustrasi, dan pita. Pembuka memakai interval 140 ms antarahuruf dengan durasi total 2,68 detik. Panjang bagian scroll misi bertambah sekitar dua pertiga. Indikator menampilkan progres scroll dan setiap ilustrasi memiliki gerakan masuk sendiri. Deskripsi masuk bertahap dengan kontras teks tetap.

