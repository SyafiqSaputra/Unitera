# UNITERA

UNITERA adalah platform internal untuk mengelola acara *team building* perusahaan, dari registrasi individu hingga pembentukan tim lintas departemen, check-in QR, rotasi misi fisik, dan publikasi hasil. Target perencanaan acara adalah 200 karyawan dalam 40 tim beranggotakan lima orang. Lihat [PRD](docs/PRD.md) untuk konteks produk dan [Requirements](docs/REQUIREMENTS.md) untuk cakupan baseline.

## Status proyek

Fase 4 menambahkan pembentukan tim, konfigurasi empat misi, rotasi, dan penugasan juri. Kandidat desain V4 Creative Playground tersedia untuk [review akhir](docs/DESIGN_RELEASE_REVIEW.md). Lihat [Rencana Implementasi](docs/IMPLEMENTATION_PLAN.md) untuk urutan fase serta [Progress](docs/PROGRESS.md) untuk status verifikasi.

## Stack dan pemeriksaan lokal

Stack proyek menggunakan satu aplikasi Next.js App Router dengan TypeScript, Tailwind CSS, dan shadcn/ui. PostgreSQL dan Supabase menyediakan database, autentikasi, dan penyimpanan. Recharts digunakan untuk visualisasi, Zod untuk validasi, Vitest dan Playwright untuk pengujian, Git/GitHub untuk version control, serta Vercel untuk deployment. Versi paket fondasi dikunci di `package-lock.json`.

| Perintah PowerShell | Versi terverifikasi saat M0 |
| --- | --- |
| `node --version` | `v22.16.0` |
| `npm.cmd --version` | `10.9.2` |
| `git --version` | `2.49.0.windows.1` |

PowerShell pada mesin audit memilih `npm.ps1` untuk perintah `npm`, dan kebijakan eksekusi memblokir skrip tersebut. Gunakan `npm.cmd` pada sesi ini.

## Jalankan pratinjau

```powershell
npm.cmd ci
npm.cmd run dev
```

Buka `http://127.0.0.1:3000`. Bagian **Pratinjau desain** menautkan layar peserta, admin, petugas, dan juri dengan data contoh. Pada build produksi, rute pratinjau tertutup secara default. Aktifkan `UNITERA_ENABLE_DESIGN_PREVIEW=true` hanya pada lingkungan review terisolasi.

### Alur lokal Fase 2

- Buat akun melalui `/register` setelah acara terpublikasi dan pendaftaran dibuka. Buka tautan verifikasi dari Mailpit di browser yang sama, lalu lengkapi pendaftaran dan lihat statusnya di `/participant`.
- Akses `/admin` memerlukan peran pengelola. Admin dapat memublikasikan draf, menutup registrasi, serta mengundang atau mencabut akses petugas dan juri. Super Admin dapat membuat draf pertama.
- Bootstrap Super Admin pertama dilakukan melalui koneksi administratif. Setelah akun awal terverifikasi, jalankan [skrip bootstrap](supabase/bootstrap/super-admin.sql) melalui psql dengan variabel `admin_email`. Skrip menolak bootstrap ulang dan akun nonaktif. `SUPABASE_SECRET_KEY` di environment server lokal hanya dipakai untuk undangan.
- Tetapkan `APP_BASE_URL` sesuai origin yang didaftarkan pada pengaturan redirect Supabase. Alamat lokal proyek adalah `http://127.0.0.1:3000`. Gunakan data sintetis hingga kebijakan identitas, consent, dan SMTP disahkan.

### Review pendaftaran dan tiket

Dari `/admin`, buka **Review pendaftaran** pada acara yang dikelola. Gunakan pencarian dan filter untuk membuka detail, lalu konfirmasi pemeriksaan kelayakan secara manual. Jika masih ada kandidat yang memenuhi syarat dalam daftar tunggu, Admin menggunakan **Buka kandidat FIFO berikutnya** untuk meninjau dan mempromosikan kandidat tersebut. Pembatalan mencabut tiket aktif dan mengembalikan slot kuota.

Peserta yang disetujui membuka tiket pribadi dari `/participant`. Tiket dapat ditampilkan ketika tim dan jadwal belum terbit. QR dirender di server dan hanya tersedia untuk pemilik tiket aktif.

### Tim, misi, dan jadwal

1. Di `/admin`, buka **Pembentukan tim**. Pilih metode dan ukuran maksimum, buat pratinjau, sesuaikan anggota serta ketua, lalu simpan. Tutup pendaftaran sebelum menerbitkan tim.
2. Buka **Misi dan jadwal**. Isi arena, durasi, kapasitas, aturan, dan rubrik empat misi. Aktifkan juri acara melalui pengelolaan staf.
3. Buat rotasi otomatis atau isi sesi secara manual. Periksa tim, penugasan juri, dan waktu. Simpan draf, terbitkan jadwal, lalu kembali ke **Pembentukan tim** untuk mengunci roster.
4. Peserta approved membuka **Tim saya** dan **Jadwal saya** dari portal. Juri membuka **Penugasan juri**. Halaman acara publik menampilkan waktu dan arena jadwal terbit.

## Database dan pengujian lokal

Jalankan Docker Desktop, lalu `npm.cmd run db:start` untuk Supabase lokal. Konfigurasi menyediakan skema API `api` dan skema internal `unitera_private`. Untuk pekerjaan yang membutuhkan klien Supabase, salin `.env.example` ke `.env.local` dan isi URL lokal serta *publishable key* dari CLI. Pratinjau Fase 1 dapat dibuka tanpa konfigurasi database.

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd exec -- playwright install chromium
npm.cmd run test:e2e
npm.cmd run db:test
npm.cmd run db:test:api
```

Tes browser menjalankan build produksi lokal pada port `4317`. Tes database membutuhkan Supabase lokal yang berjalan dan memakai data uji di dalam transaksi. Tes Data API membaca URL loopback dan publishable key dari `.env.local` atau environment proses.

Pada mesin pengembangan Windows ini, Supabase Fase 1 diverifikasi lewat distro WSL `UniteraDev` di drive D karena penyimpanan Docker Desktop bermasalah. Instance verifikasi memakai salinan lokal di `supabase/.temp/native-wsl/project`. Untuk mengulang verifikasi setelah ada migrasi baru, salin migrasi dan tes yang berubah dari folder `supabase/` ke instance tersebut sebelum menjalankan perintah berikut. Dokumentasi, konfigurasi, dan migrasi di repository tetap menjadi sumber utama.

```powershell
$UniteraWslProject = '/mnt/d/Unitera/supabase/.temp/native-wsl/project'
wsl.exe -d UniteraDev -u unitera --exec /usr/local/bin/supabase --workdir $UniteraWslProject stack status
wsl.exe -d UniteraDev -u unitera --exec /usr/local/bin/supabase --workdir $UniteraWslProject test db
node --env-file=.env.local --test tests/integration/data-api.test.mjs
```

Setelah perubahan API, hasilkan ulang `src/types/database.generated.ts` dengan `supabase gen types typescript --local --schema api` terhadap database pengembangan yang sudah menjalankan migrasi terbaru. Gunakan workdir WSL yang sama jika instance aktif ada di WSL.

## Dokumentasi

| Dokumen | Kegunaan |
| --- | --- |
| [PRD lengkap](docs/UNITERA-PRD-COMPLETE.md) dan [Rencana Implementasi](docs/IMPLEMENTATION_PLAN.md) | Spesifikasi produk dan urutan fase yang digunakan |
| [Project Knowledge](docs/UNITERA_PROJECT_KNOWLEDGE.md) | Rekonstruksi konteks awal dari diskusi proyek |
| [PRD](docs/PRD.md) dan [Requirements](docs/REQUIREMENTS.md) | Tujuan produk, ruang lingkup, dan kebutuhan yang dapat ditelusuri |
| [Architecture](docs/ARCHITECTURE.md) dan [Database Design](docs/DATABASE_DESIGN.md) | Arah teknis dan agenda desain M2 |
| [User Flow](docs/USER_FLOW.md) dan [UI/UX Guidelines](docs/UI_UX_GUIDELINES.md) | Alur peran dan panduan pengalaman pengguna |
| [Decisions](docs/DECISIONS.md) | Keputusan yang disetujui, usulan, dan pertanyaan terbuka |
| [Development Roadmap](docs/DEVELOPMENT_ROADMAP.md) dan [Progress](docs/PROGRESS.md) | Urutan milestone, dependensi, dan status verifikasi |
| [AGENTS.md](AGENTS.md) | Aturan kerja untuk agen dan kontributor |
