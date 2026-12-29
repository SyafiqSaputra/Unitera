# UNITERA — Complete Product Requirements Document (PRD)

**Version:** 2.0 — single-document development baseline / review candidate  
**Date:** 22 Desember 2026  
**Project:** UNITERA Event Registration & Management System  
**Owner:** Syafiq / product owner; penyelenggara event mengesahkan kebijakan operasional  
**Language:** Bahasa Indonesia, istilah teknis dan nama permainan dapat berbahasa Inggris  
**Status:** Konsep dan stack telah disepakati pada pembahasan sebelumnya. Rancangan produk/teknis sudah tersedia; desain V3 merupakan arah visual terakhir, belum disahkan final. Tidak ada klaim fitur aplikasi atau deployment telah selesai.

## 0. Kontrak penggunaan PRD

**Ini adalah satu-satunya dokumen PRD yang perlu diberikan ke Codex untuk memahami spesifikasi produk dari awal sampai akhir.** Semua detail penting — konsep, requirement fungsional, peran, flow, data, aturan bisnis, permainan, UI/UX, arsitektur, API, keamanan, testing dan gate peluncuran — berada di dalam file yang sama. Tidak ada prerequisite membaca knowledge, PRD, arsitektur, design guideline atau prototype lain. Aset ilustrasi/font/logo aktual tetap file binary terpisah bila kelak dibuat; tekstual creative brief, token, wireframe dan spesifikasi interaksinya sudah ada di D.

**Tujuan file:** menjadi source of truth produk untuk menyusun phase development bersama pemilik proyek di Codex. PRD menjelaskan *apa* yang dibangun dan *bagaimana perilaku yang diterima*, termasuk rancangan teknis. PRD tidak memerintahkan Codex langsung coding dan tidak menetapkan phase/milestone yang sudah dikunci. Bagian E menetapkan cara merancang phase bersama, dependensi dan definisi selesai; setelah disetujui, phase plan dapat dicatat di repository.

### 0.1 Cara mencari bagian

| Bila ingin memahami… | Baca bagian |
|---|---|
| Identitas, konsep, konteks dan siapa pesertanya | [01](#identitas), [A.1–A.3](#a1) |
| Cerita pengalaman peserta, field registrasi, status dan queue | [02](#perjalanan), [A.5–A.7](#a5) |
| Pembentukan tim, empat misi, rotasi, rubrik, peringkat | [03](#operasi), [A.8](#a8), [B.7](#b7) |
| Operasional, scan dan penanganan kejadian | [04](#hari), [A.7.6](#a7), [B.7.4](#b7) |
| Functional requirements, permission, lifecycle, acceptance criteria | [A (seluruhnya)](#produk) |
| Arsitektur, data dictionary, ERD, API, RLS, transaksi, deployment | [B (seluruhnya)](#teknis) |
| Layar dan interaksi menurut role | [C](#layar), [D.6](#screen-spec) |
| Design system, wireframe, typography, responsive, motion, art direction | [D](#design) |
| Traceability kebutuhan → route → data → bukti | [07](#peta) |
| Pengujian, keputusan terbuka, production readiness | [09](#rilis), [A.16](#a16), [B.12](#b12), [E](#planning) |
| Cara memberikan prompt dan merancang phase bersama Codex | [E](#planning) |
| Istilah | [Glosarium](#glosarium) |

### 0.2 Prioritas dan arti status

- **DISEPAKATI**: konsep UNITERA dan tech stack pokok; tetap tunduk pada keputusan eksplisit terbaru pemilik proyek.
- **BASELINE**: aturan kerja rinci dari PRD/architecture yang dipulihkan. Gunakan untuk menyusun desain, rencana dan data uji; bukan klaim kebijakan penyelenggara sungguhan disahkan. A.16 memegang keputusan bisnis; B menjabarkan arsitektur/kontrak teknis; C/D menjabarkan UI. Bila bertentangan, hentikan bagian terdampak dan minta keputusan.
- **USULAN**: visual extension token, wireframe detail, target performa, pendekatan teknis yang belum terbukti. Bisa direview dan diubah dengan alasan, tanpa mengubah domain behavior sembarangan.
- **TERBUKA**: keputusan yang belum ditetapkan atau membutuhkan bukti. Jangan mengisi dengan data mock lalu menganggap nyata. Daftar keputusan eksplisit ada di E.2.
- **P0/P1/P2** pada A.3 adalah prioritas cakupan produk, bukan urutan phase. P0 harus tercakup pada rencana V1; P1/P2 hanya jika disetujui, bukan alasan menambah scope secara otomatis.

Dokumen ringkas lama di repository boleh dipertahankan sebagai catatan historis/indeks, tetapi jangan membuat requirement tandingan. PRD ini dimaksudkan menggantikan knowledge ringkas dan dokumentasi awal sebagai acuan setelah pemilik menyetujuinya. Codex harus membaca PRD lengkap secara berbagian, memastikan memahami ID requirement dan bagian relevan, lalu merancang phase dengan owner. Jangan menghapus atau menimpa pekerjaan lokal tanpa review diff.

### 0.3 Snapshot sistem

| Aspek | Baseline |
|---|---|
| Produk | Web corporate team-building untuk karyawan internal; satu event aktif V1 |
| Capacity | 200 approved (configurable), target 40 tim jika masing-masing 5; min 4, max 5 |
| User types | Visitor, Participant, Registration Staff, Mission Judge, Event Admin, Super Admin |
| Registrasi | Gratis, individual; akun dan email verification → form → PENDING → review manual |
| Approval | APPROVED menerbitkan satu QR pass pribadi; full/waitlist, reject dan cancel dipisah |
| Team | Smart balanced/random assignment + manual adjustment, publish, lock |
| Day of event | Personal QR check-in/manual fallback; minimum 4 hadir untuk kompetisi; empat misi fisik bergilir |
| Result | 4 × 100 poin maks. 400; finalized only; total → Mind Maze → shared rank; DNS/DQ unranked; final snapshot |
| Public UX | Poster expedition Indonesia / "Beda divisi, satu tim." |
| Operational UX | Teal/cream design, peserta mobile, admin desk-first, staff/judge task-first |
| Stack | Next.js App Router, TypeScript, Tailwind, shadcn/ui, Supabase Auth/PostgreSQL/Storage, Zod, Recharts, Vitest/Playwright, Git/GitHub, Vercel |
| Bukan scope | Pembayaran, game engine digital P0, self-created team, custom SaaS multi tenant, offline sinkronisasi penuh |

### 0.4 Gambaran sistem end-to-end

```mermaid
flowchart TD
  A[Admin konfigurasi dan publish event] --> B[Visitor lihat event dan daftar individual]
  B --> C[Signup dan verifikasi email]
  C --> D[Form registrasi dan consent]
  D --> E[PENDING]
  E --> F{Admin review kelayakan}
  F -->|Tidak layak| G[REJECTED tanpa QR]
  F -->|Layak| H{Kuota tersedia}
  H -->|Penuh| I[WAITLISTED tanpa QR]
  I -->|Admin promosi valid sebelum cutoff| J[APPROVED dan QR aktif]
  H -->|Tersedia| J
  J --> K[Peserta login: status dan QR pribadi]
  J --> L[Admin smart team generator dan manual review]
  L --> M[Publish tim]
  M --> N[Publish jadwal dan penugasan juri, lock roster]
  K --> O[Petugas scan atau lookup dan konfirmasi]
  N --> O
  O --> P{Tim minimal 4 anggota hadir}
  P -->|Tidak| Q[Admin kelola pengecualian / DNS]
  P -->|Ya| R[Rotasi 4 misi fisik]
  R --> S[Juri save draft lalu finalize]
  S --> T[Leaderboard sementara, jumlah misi resmi]
  Q --> U[Rekonsiliasi outcome, skor, kelayakan]
  T --> U
  U --> V{Semua outcome terminal dan valid}
  V -->|Belum| U
  V -->|Ya| W[Admin publish snapshot final]
  W --> X[Laporan, pengumuman, export, close/archive]
```

Akun dan registrasi adalah status terpisah. Peserta approved tidak perlu menunggu tim untuk QR. Draft tim/jadwal/skor tidak dapat dilihat sebagai data publik. QR tidak otomatis membuktikan kehadiran tanpa konfirmasi petugas. Tidak ada nilai atau juara palsu di UI ketika data belum tersedia.

<a id="identitas"></a>

## 01 · Identitas dan keputusan

### 1.1 Apa yang sedang dibangun

Panitia perlu menjawab lima pertanyaan sepanjang acara. Siapa sudah lolos pemeriksaan? Siapa masuk tim mana? Kapan setiap tim berpindah arena? Siapa hadir? Nilai mana yang sudah resmi? UNITERA menyatukan jawaban itu di satu sistem agar peserta, petugas, dan juri tidak mengandalkan salinan daftar yang berbeda.

Peserta adalah **karyawan internal**. Peserta tidak membeli tiket, mengundang rekan ke tim, memilih lawan, atau memilih cabang olahraga. Mereka mengikuti empat permainan fisik. Website dipakai untuk mengelola pendaftaran, mengarahkan peserta di lokasi, dan mengumumkan skor.

| Aspek | Keputusan atau asumsi kerja | Dampak |
|---|---|---|
| Cakupan | Satu event aktif pada V1 | Semua data tetap membawa konteks event agar rekam jejak tidak bercampur. |
| Kuota | 200 pendaftaran disetujui | Jumlah akun, jumlah form masuk, dan jumlah tiket aktif punya arti berbeda. |
| Tim | 4–5 anggota, target 40 tim ketika penuh dan memakai maksimum 5 | Ukuran dan jumlah tim dihitung dari peserta yang memenuhi syarat. |
| Kehadiran | Minimal empat anggota hadir untuk bertanding | Tim dengan empat anggota tidak punya cadangan jika satu orang absen. |
| Misi | Empat arena, masing-masing 20 menit, jeda perpindahan 5 menit | Kebutuhan alat, petugas, dan waktu bergantung pada jumlah tim paralel. |
| Skor | Maksimal 100 poin per arena, 400 per tim | Nilai resmi dikelola per tim dan misi. |
| Hasil | Total, lalu nilai Mind Maze, kemudian peringkat bersama | Tim yang seri dapat menambah jumlah penerima penghargaan. |
| Bahasa dan waktu | Indonesia, nama arena Inggris, zona tampilan awal Asia/Jakarta | Simpan waktu absolut dan gunakan zona event untuk tampilan serta jadwal. |

### 1.2 Riwayat yang perlu diwariskan

| Tahap | Keputusan dan alasan | Status |
|---|---|---|
| Brief awal | Referensi SPORTUNITY memperlihatkan kebutuhan form, panel admin, antrean, rekap, dan operasional hari acara. UNITERA memakai permainan, identitas dan alur tim sendiri. | Riwayat |
| Brainstorming | Nama awal Nexus Quest diganti menjadi UNITERA. Peserta bertemu rekan lintas departemen melalui tantangan kolaboratif. | Disepakati |
| 19 Des 2026 · produk | PRD v1.0 direvisi. Akun, pendaftaran, approval dan tiket dipisahkan. D-01 sampai D-08 menjadi pedoman kerja. | Baseline |
| 19 Des · arsitektur | Next.js dan Supabase dalam satu aplikasi modular. Basis data menjaga kuota, keunikan, perubahan status dan histori. | Stack disepakati, rincian desain di B |
| 19 Des · UI V1 | Palet hijau dan lime, foto utama, tata letak aplikasi. Masukan pengguna meminta karakter acara yang lebih kuat. | Arsip |
| 19 Des · UI V2 | Ilustrasi empat adegan, judul besar dan transisi bertahap. Pengguna masih menginginkan komposisi yang lebih khas. | Arsip |
| 19 Des · UI V3 | Poster ekspedisi Indonesia, lettering UNITERA dan empat ilustrasi arena. Prototipe privat serta HTML mandiri tersedia. | Arah visual terbaru, persetujuan akhir belum tercatat |
| 19 Des · studi gerak | GIF dan MP4 berdurasi delapan detik memperagakan gerak tambahan. | Contoh terpisah |
| 22 Des · konsolidasi | Peta konteks ditulis dan pengujian logika prototipe diulang. | Status dokumen ini |

**Tiga angka versi yang berbeda.** V1 berarti lingkup aplikasi operasional pertama. V3 berarti iterasi ketiga tampilan. Edisi 1.0 pada sampul mengacu pada panduan ini. Tulisan “Team Challenge 2027” hanya contoh identitas edisi.

### 1.3 Batas produk

P0 mencakup alur sampai laporan dan arsip. Pengiriman email verifikasi, pemulihan, dan undangan staf termasuk kebutuhan identitas P0. Notifikasi acara otomatis lewat WhatsApp atau email, layar TV, undian, merchandise lanjutan dan permainan digital menunggu P1. Banyak event sekaligus, pembuat form dan SaaS multi-tenant berada di P2. Belum ada keputusan integrasi HRIS, SSO, pembayaran, atau aplikasi native.

Tidak ada kebutuhan mengumpulkan MCU, NIK, riwayat kesehatan, ukuran jersey atau dokumen medis dari contoh situs awal. Bila penyelenggara mengusulkan kolom baru, jelaskan tujuan, pihak yang akan melihatnya, dan masa simpan sebelum mengubah skema.

<a id="perjalanan"></a>

## 02 · Contoh satu peserta dari awal sampai hasil

### 2.1 Cerita uji dengan data fiktif

Bayangkan seorang karyawan dari divisi operasi membuka tautan acara lewat ponselnya. Nomor contoh pendaftarannya `REG-0042`. Ini contoh untuk memahami urutan, format nomor produksi belum ditetapkan.

| Langkah | Yang terjadi | Yang harus bisa dilihat atau dilakukan |
|---|---|---|
| 1 | Pengunjung membuka halaman acara | Membaca syarat, empat arena, ketersediaan, dan jadwal umum ketika sudah terbit. |
| 2 | Membuat akun email perusahaan dan kata sandi | Menerima instruksi verifikasi. Jika keluar, dapat melanjutkan setelah verifikasi. |
| 3 | Akun aktif, pendaftaran belum dikirim | Portal menawarkan “Lanjutkan pendaftaran”. Belum ada tiket. |
| 4 | Melengkapi data, meninjau dan menyetujui syarat | Server memeriksa periode, identitas, versi syarat dan duplikasi. Tampil nomor pendaftaran serta `PENDING`. |
| 5 | Admin mencocokkan identitas dengan rujukan karyawan | Jika lolos dan tersedia kuota, keputusan `APPROVED` dan tiket aktif terjadi dalam satu transaksi. |
| 6 | Masuk kembali saat tim belum diumumkan | Tiket QR sudah tersedia. Tim dan jadwal memiliki pesan tunggu masing-masing. |
| 7 | Panitia memublikasikan tim terlebih dahulu | Anggota, ketua, dan nama tim terlihat. Peserta belum melihat draf jadwal. |
| 8 | Jadwal diterbitkan | Peserta melihat waktu, zona, urutan arena dan perubahan yang diumumkan. |
| 9 | Datang ke venue | Tunjukkan QR pribadi ke petugas. Setelah konfirmasi, portal menampilkan waktu hadir. |
| 10 | Tim menjalankan misi | Peserta melihat misi berikutnya dan berapa misi yang sudah dinilai. Juri hanya dapat menilai penugasannya. |
| 11 | Seluruh hasil diverifikasi | Hasil sementara digantikan publikasi final versi tertentu. Riwayat revisi tetap tersedia bagi pihak berwenang. |

**Jawaban untuk pertanyaan “setelah login langsung dapat QR?”** Login membuka akun. Status pendaftaran yang menentukan tiket. Satu peserta yang sudah disetujui memperoleh satu tiket pribadi meskipun pembagian tim belum selesai. Ketua tim tidak memegang satu tiket untuk semua anggota.

### 2.2 Kamus form yang bisa langsung dipakai desain dan QA

| Data | Sumber dan waktu | Aturan pemakaian |
|---|---|---|
| Email | Akun, sebelum registrasi | Status terverifikasi bersumber dari Auth. Tampilkan email terverifikasi sebagai baca-saja pada formulir. |
| Kata sandi dan konfirmasi | Tahap akun | Konfirmasi untuk mencegah salah ketik. Gunakan layanan Auth. Jangan masukkan dalam profil peserta, laporan, audit, atau data contoh. |
| Nama lengkap | Peserta | Wajib, diperiksa terhadap rujukan yang ditentukan panitia. Perubahan setelah review melalui prosedur terkendali. |
| Nomor pekerja | Peserta | Wajib berupa teks. Simpan nol di awal. Pastikan normalisasi konsisten untuk keunikan per event. Format resminya masih perlu dipastikan. |
| Departemen | Pilihan dari master event | Wajib, harus aktif, dipakai untuk distribusi tim. |
| WhatsApp | Peserta | Kontak wajib. Tidak muncul di publik. Konvensi nomor lokal dan internasional perlu disepakati. |
| Area kerja | Peserta | Opsional. Kosong tidak memblokir registrasi. |
| Preferensi tim | Peserta | Opsional. Menjadi masukan bagi panitia, tanpa jaminan anggota tertentu. |
| Persetujuan | Peserta saat review | Wajib. Catat versi ketentuan dan waktu persetujuan. Jika versi berubah, tampilkan versi baru untuk ditinjau lagi. |
| Nomor, waktu, pemilik, status, peninjau | Sistem atau petugas berwenang | Jangan percaya nilai dari form pengguna. Keputusan admin dicatat sesuai peran. |

### 2.3 Kontrak pengalaman ketika status berubah

| Kondisi | Pesan contoh | Tindakan yang tersedia |
|---|---|---|
| Email belum aktif | “Cek email perusahaan untuk melanjutkan.” | Kirim ulang sesuai batas atau perbaiki alamat melalui alur akun. |
| Form terbuka ketika waktu habis | “Pendaftaran sudah ditutup. Data belum terkirim.” | Kembali ke informasi acara. Jika respons sebelumnya hilang, cek status dahulu. |
| Pending | “Panitia sedang memeriksa pendaftaranmu.” | Buka detail dan nomor pendaftaran. |
| Waitlisted | “Kuota penuh. Kamu masuk daftar tunggu.” | Pantau portal. Jangan menjanjikan slot atau menampilkan QR. |
| Rejected | “Pendaftaran belum bisa disetujui.” | Tampilkan alasan yang layak dibagikan dan kanal bantuan resmi bila tersedia. |
| Approved, belum ada tim | “Tiketmu siap. Pembagian tim menyusul.” | Buka tiket. |
| Tim terbit, jadwal belum | “Tim sudah diumumkan. Jadwal arena menyusul.” | Lihat anggota dan ketua. |
| Cancelled | “Pendaftaran telah dibatalkan.” | Sembunyikan tiket aktif, tolak token lama, pertahankan histori sesuai kebijakan. |
| Sudah check-in | “Kehadiran sudah tercatat.” | Tampilkan jam pertama dan agenda berikut. |
| Hasil sedang direvisi | “Panitia sedang meninjau hasil.” | Jangan menampilkan hasil lama seolah masih berlaku. |

Teks di atas merupakan usulan mikrocopy. Syarat, kontak bantuan dan kebijakan menyampaikan alasan penolakan menunggu panitia.

### 2.4 Satu slot tersisa, dua admin bekerja bersamaan

1. Ada 199 orang disetujui dari 200. Dua admin masing-masing memeriksa satu pendaftar yang layak.
2. Kedua layar bisa menampilkan satu tempat kosong. Database memproses perubahan yang memengaruhi kapasitas secara bergiliran untuk event yang sama.
3. Transaksi pertama yang berhasil membuat satu tiket aktif dan menyelesaikan approval. Transaksi berikutnya memeriksa ulang jumlah dan menaruh kandidat yang layak di `WAITLISTED`.
4. Jika penerbitan tiket gagal, transaksi persetujuan terkait harus batal seluruhnya. Dashboard tidak boleh menambah kuota terpakai karena klik tombol saja.
5. Bila peserta batal sebelum penguncian, cabut tiket dan tandai tim terdampak. Admin dapat mempromosikan kandidat pertama yang memenuhi syarat menurut `waitlisted_at` lalu ID sebelum cutoff dan lock. Promosi adalah aksi manual.
6. Jika koneksi putus setelah pengiriman, periksa hasil yang sudah tersimpan. Untuk pengulangan permintaan yang sama, pertahankan kunci idempotensi. Data yang sudah berubah memerlukan peninjauan ulang.

**Keputusan yang masih penting:** saat sudah ada antrean dan slot terbuka, apakah approval baru harus menunggu antrean lama? PRD menentukan FIFO untuk promosi, tetapi prioritas lintas jalur perlu dipastikan. Uji kedua jalur secara bersamaan setelah keputusan dibuat.

<a id="operasi"></a>

## 03 · Cara membuat tim, menjalankan arena dan menentukan pemenang

### 3.1 Siapa membuat tim dan lewat apa?

Event Admin membuka **Pengaturan tim**. Sistem menyiapkan rancangan dari peserta yang disetujui dan memiliki akun aktif. Panitia meninjau distribusi departemen, keanggotaan dan ketua. Peserta mengetahui hasilnya melalui portal setelah publikasi. Tidak ada kode undangan tim atau perekrutan mandiri dalam V1.

| Langkah admin | Pemeriksaan penting | Hasil |
|---|---|---|
| Pilih kumpulan peserta | Periksa calon yang sudah disetujui tetapi akunnya nonaktif. Selesaikan konflik secara eksplisit. | Kumpulan peserta layak beserta versi `pool_version`. |
| Pilih metode | `BALANCED` mengutamakan variasi departemen dan ukuran seimbang. `RANDOM` mengacak peserta dengan ukuran tetap valid. | Draf yang dapat direproduksi dari masukan dan seed yang sama. |
| Tinjau | Periksa anggota belum teralokasi, duplikasi, distribusi, ukuran, nama, warna dan calon ketua. | Daftar masalah yang bisa ditindaklanjuti. |
| Pindah atau tukar | Anggota hanya ada sekali. Ketua harus anggota aktif di timnya. Periksa kedua tim setelah perpindahan. | Draf diperbarui. |
| Publikasi | Registrasi sudah ditutup, versi kumpulan cocok, seluruh peserta layak tercakup tepat sekali. | Tim terlihat di portal. Jadwal masih punya status tersendiri. |
| Kunci | Periksa status antrean, penyelesaian konflik, jadwal terbit dan kesiapan check-in. | Tidak ada pengacakan ulang normal. Perubahan luar biasa ditelusuri. |

**Hitungan yang bisa diuji.** Untuk N positif dan maksimum 5, hitung K = pembulatan ke atas N/5. Bagi N dengan K. Setiap tim menerima bagian bulatnya, lalu sebanyak sisa pembagian tim mendapat satu orang tambahan. Jangan lanjutkan jika ukuran terkecil di bawah 4. Ketika N nol, keluarkan keadaan kosong tanpa pembagian.

| N layak | K | Susunan | Boleh dipublikasikan dari sisi ukuran? |
|---:|---:|---|---|
| 0 | 0 | Belum ada kandidat | Tidak |
| 4 | 1 | 1 × 4 | Ya, kelayakan acara satu tim tetap keputusan panitia |
| 6 | 2 | 3 + 3 | Tidak |
| 8 | 2 | 4 + 4 | Ya |
| 11 | 3 | 4 + 4 + 3 | Tidak |
| 17 | 4 | 5 + 4 + 4 + 4 | Ya |
| 173 | 35 | 33 × 5 + 2 × 4 | Ya |
| 197 | 40 | 37 × 5 + 3 × 4 | Ya |
| 200 | 40 | 40 × 5 | Ya |

Untuk mode seimbang, proses kelompok departemen terbesar terlebih dahulu. Pilih tim yang masih punya tempat dengan anggota sedepartemen paling sedikit, lalu gunakan tingkat keterisian dan urutan dari seed sebagai pemecah seri. Distribusi sempurna bisa mustahil jika satu departemen mendominasi. Tampilkan distribusi aktual dan peringatannya. Rincian algoritme di B.7.3.

### 3.2 Empat permainan di lokasi

Berikut contoh pengarahan fasilitator. Bobot dan format berasal dari A.8. Cerita, alat, contoh aktivitas, dan catatan lapangan masih perlu diuji dalam simulasi panitia.

| Arena | Instruksi kepada tim | Bukti yang perlu diamati juri | Contoh perhitungan |
|---|---|---|---|
| A · Mind Maze | Satukan petunjuk yang dibagikan ke anggota, temukan jalur atau susunan kode, lalu serahkan solusi bersama. | Jawaban, durasi, kolaborasi dan kepatuhan. Tetapkan terlebih dahulu cara mengonversi waktu. | 38 + 27 + 18 + 10 = 93 |
| B · Build Lab | Susun struktur dari material seragam. Uji apakah struktur dapat menopang benda yang ditentukan. | Stabilitas, tinggi, kreativitas dan kolaborasi. Tetapkan prosedur ukur dan uji beban yang sama. | 35 + 25 + 18 + 9 = 87 |
| C · Brain Blitz | Jawab 20 soal. Bagi tugas diskusi dan tunjuk penyampai jawaban. | Catat jumlah benar saja. Kunci jawaban dan tingkat kesulitan harus setara antar batch. | 18 benar × 5 = 90 |
| D · Strategy Room | Selesaikan skenario menggunakan 100 unit sumber daya dan presentasikan alasan alokasi. | Efektivitas, pengelolaan, argumentasi dan kolaborasi. Pisahkan anggaran permainan dari poin hasil. | 36 + 27 + 19 + 8 = 90 |

Contoh tim di atas mendapat **360 dari 400** bila keempat nilai sudah difinalisasi dan tim memenuhi syarat. Pada Brain Blitz, input 18 berarti 18 jawaban benar. Angka 90 dihitung server. Nol jawaban benar tetap dapat menjadi skor sah apabila tim benar-benar ikut dan penilaian diselesaikan.

### 3.3 Contoh jadwal yang konsisten

Asumsi simulasi ini adalah empat arena, masing-masing lima tim serentak. Ada empat grup per batch, masing-masing berisi lima tim. Tiap grup berputar sesuai A.8. Satu ronde membutuhkan 20 menit permainan dan 5 menit perpindahan. Gunakan zona waktu event. Jam di bawah murni contoh.

| Ronde | Batch pertama | Batch kedua | Grup A | Grup B | Grup C | Grup D |
|---|---|---|---|---|---|---|
| 1 | 09.00–09.20 | 11.00–11.20 | Mind Maze | Build Lab | Brain Blitz | Strategy Room |
| 2 | 09.25–09.45 | 11.25–11.45 | Build Lab | Brain Blitz | Strategy Room | Mind Maze |
| 3 | 09.50–10.10 | 11.50–12.10 | Brain Blitz | Strategy Room | Mind Maze | Build Lab |
| 4 | 10.15–10.35 | 12.15–12.35 | Strategy Room | Mind Maze | Build Lab | Brain Blitz |

- Anggarkan 100 menit per batch termasuk lima menit setelah ronde terakhir. Pada contoh ini ada 20 menit tambahan antara akhir alokasi batch pertama dan awal batch kedua.
- Untuk 40 tim, buat 32 sesi arena (2 × 4 × 4), 160 penempatan tim ke sesi (40 × 4) dan 160 hasil misi yang diharapkan. Satu sesi menampung sampai lima penempatan.
- Dengan satu juri utama per tim yang sedang bermain, dibutuhkan **20 posisi penilaian serentak**. Orang yang sama bisa bertugas lagi pada ronde berikut bila tersedia. Lima tim per arena tidak berarti satu juri otomatis menangani lima tim.
- Jika hanya 12 juri tersedia dan setiap arena menerima tiga tim sekaligus, kapasitas satu batch menjadi 12 tim. Empat batch menampung 40 tim, misalnya 12 + 12 + 12 + 4. Alokasi naik menjadi 400 menit sebelum jeda tambahan. Ini opsi perencanaan, bukan jadwal resmi.
- Cek benturan terhadap tim, zona, juri, waktu acara, durasi perpindahan dan kapasitas. Jika susunan tim berubah, jalankan validasi jadwal lagi. Jangan mengambil jam contoh dari layar Orion sebagai jadwal resmi.

### 3.4 Perbedaan menyimpan nilai, mengesahkan nilai dan menerbitkan juara

1. Juri masuk ke sesi yang ditugaskan. Event sudah berlangsung, tim memenuhi ambang hadir, dan tugas sesuai dengan tim serta misi.
2. Setelah permainan selesai, juri dapat menyimpan draf parsial. Draf tidak ikut klasemen.
3. Saat finalisasi, periksa versi, kelengkapan, kriteria unik, rentang integer, dan batas skor. Simpan nilai, detail, revisi, perubahan outcome dan audit bersama.
4. Klasemen sementara menunjukkan skor resmi sejauh ini serta progres seperti 2/4. Dua tim dengan total sama tetapi jumlah misi berbeda belum tentu punya hasil akhir sama.
5. Admin memeriksa semua pasangan tim dan misi. Hanya `COMPLETED` dengan nilai resmi, `DNS` atau `DQ` beralasan yang menutup satu pasangan. Jika ada yang belum selesai, tunda penerbitan final.
6. Tim layak dengan empat skor resmi diurutkan menurut total menurun, lalu Mind Maze menurun. Jika hasilnya tetap sama, gunakan peringkat bersama. Nama atau ID hanya menstabilkan urutan tampilan.
7. Terbitkan salinan hasil berversi. Bila harus direvisi, batalkan keberlakuan publikasi yang terdampak secara eksplisit, tampilkan status sedang ditinjau, simpan histori, finalisasi ulang dan terbitkan versi baru.

| Tim fiktif | Maze | Build | Blitz | Strategy | Total resmi | Hasil |
|---|---:|---:|---:|---:|---:|---|
| Aruna | 95 | 85 | 90 | 90 | 360 | 1 bersama |
| Banyu | 95 | 80 | 95 | 90 | 360 | 1 bersama |
| Cakra | 93 | 87 | 90 | 90 | 360 | 3 karena Mind Maze lebih rendah |
| Damar | 90 | 90 | 85 | 85 | 350 | 4 |
| Embun | 100 | DNS | 100 | 100 | 300 dari tiga skor sah | Tanpa peringkat |

Jika satu misi masih `AWAITING_SCORE`, tabel ini belum boleh disebut hasil final. Jika tim memiliki `DNS` atau `DQ`, tampilkan terpisah. Panitia perlu menentukan berapa hadiah yang disediakan ketika ada seri pada posisi pemenang.

<a id="hari"></a>

## 04 · Panduan operasi dan penanganan kejadian

Panduan berikut adalah rancangan SOP. Penanggung jawab dan jam pelaksanaan diisi penyelenggara saat simulasi lapangan.

| Tahap | Penanggung jawab | Bukti sebelum lanjut |
|---|---|---|
| Persiapan | Pemilik acara dan Super Admin | Penyelenggara, event, admin utama, lokasi, zona waktu dan pemilik keputusan jelas. |
| Sebelum pembukaan | Event Admin | Master departemen, rujukan pemeriksaan, kuota, periode, versi ketentuan, jalur bantuan dan uji pengiriman email tersedia. |
| Registrasi | Admin pemeriksa | Antrean, alasan keputusan dan tiket terbit cocok dengan laporan. Tidak ada tiket pada pendaftaran yang belum disetujui. |
| Penutupan daftar | Koordinator peserta | Tutup submit, selesaikan tinjauan dan promosi sebelum cutoff. Selesaikan konflik akun atau pembatalan. |
| Sebelum hari H | Koordinator tim dan arena | Anggota serta ketua valid, jadwal diterbitkan, juri ditugaskan, alat cukup dan rencana tim dikunci sesuai kebijakan. |
| Gerbang | Petugas registrasi | Uji QR sah, tiket dicabut, pemindaian ulang, pencarian manual, dan jalur eskalasi. |
| Sebelum ronde pertama | Event Admin | Check-in ditutup sesuai batas, koreksi dicatat, tim kurang dari empat anggota hadir ditangani. |
| Setiap ronde | Fasilitator dan juri | Identitas tim serta rubrik tepat. Rekap tim yang belum dinilai atau membutuhkan keputusan admin. |
| Penutupan | Pemilik hasil dan Event Admin | Seluruh outcome terminal, hitung ulang skor, verifikasi seri dan keputusan pengecualian. Publikasikan hasil lalu ekspor, selesaikan dan arsipkan. |

### 4.1 Meja check-in

Petugas memilih event yang benar dan membuka kamera atas tindakan pengguna. Scan atau masukkan nomor tiket/registrasi yang tepat. Cari data minimum, cocokkan identitas sesuai SOP, lalu konfirmasikan. Sistem mengulang pemeriksaan hak akses, periode, status pendaftaran dan tiket. Pemindaian kedua mengembalikan waktu asli. Petugas tidak boleh menambahkan kehadiran hanya karena QR terbaca.

| Kejadian | Respons petugas | Keputusan sistem dan tindak lanjut |
|---|---|---|
| Kamera ditolak | Gunakan pencarian nomor secara tepat. | Terapkan pemeriksaan sama seperti QR. |
| QR tidak dikenal atau dicabut | Arahkan ke meja bantuan, hindari membacakan data orang lain. | Tidak mencatat kehadiran. |
| Dua gerbang mengonfirmasi peserta yang sama | Baca hasil dan waktu pertama. | Satu rekaman kehadiran, konfirmasi kedua menghasilkan `ALREADY_CHECKED_IN`. |
| Internet terputus | Gunakan daftar cadangan terkendali sesuai SOP, catat waktu, petugas dan referensi minimal. | Rekonsiliasi oleh pihak berwenang setelah pulih. Jika jendela tutup, jalankan prosedur koreksi resmi. Sinkronisasi offline otomatis di luar V1. |
| Ketua mengundurkan diri | Eskalasi ke admin. | Periksa kembali ketua, jumlah anggota, tiket, roster dan jadwal. Jaga histori setelah lock. |
| Hanya tiga anggota hadir | Jangan mulai misi sebagai tim yang memenuhi syarat. | Admin memeriksa koreksi yang sah dan mencatat DNS untuk misi yang tidak diikuti. |
| Juri salah tim atau salah skor | Hentikan perubahan lanjutan dan laporkan referensi sesi. | Admin membuka ulang dengan alasan. Rekam revisi dan cegah perubahan hasil publik diam-diam. |

### 4.2 Rekonsiliasi sebelum pulang

- Bandingkan jumlah pendaftaran per status terhadap populasi dan filter yang sama. Jangan menjumlahkan akun yang belum submit sebagai pendaftar.
- Bandingkan peserta approved dengan tiket aktif. Selisih harus dapat dijelaskan atau diinvestigasi sebelum pembukaan gerbang.
- Hitung kehadiran unik yang berlaku. Pisahkan belum hadir sebelum cutoff dan absen setelah cutoff. Hindari menghitung entri koreksi yang dibatalkan.
- Periksa bahwa jumlah anggota unik sama dengan jumlah peserta yang memenuhi syarat ketika tim dikunci. Setiap ketua harus berasal dari timnya.
- Rekap `jumlah tim × empat misi`. Setiap pasangan hanya punya satu outcome saat ini. Bandingkan jumlah yang diharapkan, nilai sah, DNS, DQ dan yang masih terbuka.
- Cocokkan peringkat pada ekspor dengan versi publikasi yang sama. Simpan catatan filter laporan, waktu, aktor, jumlah baris dan alasan koreksi sesuai kewenangan.

<a id="produk"></a>

## Lampiran A · Spesifikasi produk dan kriteria penerimaan

Rujukan keputusan produk, cakupan, alur, aturan dan pengujian. Mulai dari [A.16](#a16) bila hanya memerlukan baseline.

- [A.1 · Executive summary](#a1)
- [A.2 · Konsep event dan baseline operasi](#a2)
- [A.3 · Ruang lingkup dan prioritas](#a3)
- [A.4 · Aktor dan hak akses](#a4)
- [A.5 · End-to-end flow](#a5)
- [A.6 · Status dan transisi](#a6)
- [A.7 · Functional requirements dan acceptance criteria](#a7)
- [A.8 · Game design & event operation](#a8)
- [A.9 · Information architecture](#a9)
- [A.10 · Model data konseptual (bukan schema final)](#a10)
- [A.11 · Non-functional requirements](#a11)
- [A.12 · User stories prioritas dan skenario UAT](#a12)
- [A.13 · Success metrics](#a13)
- [A.14 · Development approach (phase diputuskan bersama)](#a14)
- [A.15 · Risiko dan mitigasi](#a15)
- [A.16 · Requirement baseline dan decision log](#a16)
- [A.17 · Cara menggunakan dokumen ini di Codex](#a17)


**Tagline:** Unite. Challenge. Achieve.  
**Sumber baseline:** PRD 1.0 yang dikonsolidasikan dalam edisi 2.0 (operational sign-off pending)  
**Tanggal:** 19 Desember 2026  
**Produk:** UNITERA Event Registration & Management System  
**Bahasa produk:** Indonesia (nama fitur dan permainan dapat menggunakan istilah Inggris)  
**Status development:** Kondisi repo harus diaudit; bukan bukti implementasi.  
**Pemilik keputusan produk:** Penyelenggara event / pengelola project

> Baseline development UNITERA setelah persetujuan konsep dan tech stack. Aturan pada A.16 menjadi default implementasi studi kasus; keputusan venue, rubrik rinci, kebijakan acara dan data production belum dikonfirmasi penyelenggara. Perubahan baseline harus dicatat dan disetujui. Dokumen ini bukan bukti implementasi.

<a id="a1"></a>

### A.1 · Executive summary

UNITERA adalah platform web untuk mengelola corporate team-building event berbasis misi. Karyawan mendaftar secara individual, panitia memverifikasi pendaftaran, sistem menyusun tim lintas departemen, peserta mendapatkan tiket QR dan jadwal, lalu tim menyelesaikan empat permainan fisik di venue. Juri memberikan skor melalui portal penilaian dan sistem menampilkan klasemen berdasarkan nilai yang telah difinalisasi.

UNITERA terinspirasi dari kebutuhan alur registrasi dan operasional event perusahaan. Produk memiliki identitas visual, konsep permainan, dan interface sendiri; tidak menyalin branding, aset, atau tampilan sistem referensi.

#### Permasalahan

- Pendaftaran dan verifikasi manual di banyak spreadsheet menyulitkan koordinasi panitia.
- Pembentukan tim lintas departemen, pembagian jadwal, dan pencatatan kehadiran membutuhkan kontrol kapasitas dan pemeriksaan duplikasi.
- Skor yang tersebar dapat menyebabkan kesalahan rekap dan menyulitkan transparansi klasemen.
- Peserta membutuhkan satu tempat untuk melihat tiket, status, tim, jadwal, dan hasil.

#### Tujuan produk

1. Menyatukan perjalanan peserta dari registrasi sampai hasil akhir.
2. Mengurangi pekerjaan administratif berulang dengan alur verifikasi dan smart team generator.
3. Mendukung operasional check-in dan penilaian yang konsisten dan dapat ditelusuri.
4. Menampilkan hasil kompetisi secara jelas tanpa membuka data pribadi peserta.
5. Menyiapkan fondasi yang dapat digunakan kembali untuk event dengan aturan sejenis, tanpa membangun SaaS multi-tenant pada versi pertama.

<a id="a2"></a>

### A.2 · Konsep event dan baseline operasi

| Parameter | Baseline development |
|---|---|
| Target peserta | Karyawan internal perusahaan penyelenggara |
| Format event | Kompetisi tim secara fisik di venue |
| Maksimal peserta disetujui | 200 |
| Kapasitas tim | 4–5 orang; target 40 tim jika 200 peserta dan 5 per tim |
| Model registrasi | Individual, gratis, bukan pembelian tiket |
| Verifikasi | Email terverifikasi dan approval manual panitia |
| Pembentukan tim | Smart assignment lintas departemen, penyesuaian manual, lalu publish |
| Tiket | Satu e-ticket QR per peserta yang approved |
| Check-in | Scan oleh petugas berwenang; pencarian manual sebagai alternatif |
| Permainan | Mind Maze, Build Lab, Brain Blitz, Strategy Room |
| Skor | Maksimal 100 poin per misi, 400 poin per tim |
| Peringkat | Total skor resmi → skor Mind Maze → peringkat bersama jika masih sama; tim DNS/DQ tidak masuk ranking final |
| Penghargaan | Tiga peringkat terbaik termasuk seri; jumlah hadiah mengikuti kebijakan penyelenggara |
| Platform | Website responsif; mobile-first untuk peserta, nyaman di desktop untuk admin |

**Asumsi:** satu event aktif pada V1. Struktur dan konfigurasi event tidak di-hardcode agar bisa digunakan kembali pada iterasi berikutnya. Registrasi, tim, tiket, sesi, dan skor selalu berada dalam konteks event yang benar.

#### Tujuan pengalaman

- Peserta: tahu kapan dan ke mana harus datang, tanpa bertanya berulang kepada panitia.
- Panitia: memiliki satu sumber data operasional yang konsisten.
- Juri: bisa menilai tim yang ditugaskan dengan rubrik jelas.
- Penyelenggara: memperoleh hasil dan laporan event yang dapat diverifikasi.

<a id="a3"></a>

### A.3 · Ruang lingkup dan prioritas

**P0** = wajib agar V1 dapat beroperasi end-to-end. **P1** = peningkatan setelah V1 stabil. **P2** = pengembangan masa depan.

| Modul | Prioritas |
|---|---|
| Website publik dan informasi event | P0 |
| Registrasi, login, verifikasi email, pemulihan akun | P0 |
| Portal peserta dan status pendaftaran | P0 |
| Admin dashboard, peserta, approval, waiting list | P0 |
| Smart team generator, review, publish, lock | P0 |
| E-ticket QR dan check-in manual/scanner | P0 |
| Manajemen misi, rubrik, jadwal dan penugasan juri | P0 |
| Portal juri, scoring, leaderboard sementara/final | P0 |
| Pengaturan event, staff, role, audit terhadap tindakan kritis | P0 |
| Laporan dan export CSV/XLSX dasar | P0 |
| Pengumuman penting di portal peserta | P0 |
| Layar live venue khusus TV/LED dengan rotasi konten | P1 |
| Raffle/doorprize dan merchandise lanjutan | P1 |
| Pengiriman notifikasi WhatsApp/email operasional otomatis | P1 |
| Kuis/puzzle digital, timer sinkron, penilaian otomatis | P1 |
| Multi-event dashboard, custom form builder, multi-tenant SaaS | P2 |

#### Di luar cakupan V1

- Pembayaran, checkout, pengembalian dana, atau tiket berbayar.
- Pembuatan tim mandiri oleh peserta.
- Game engine digital untuk keempat misi.
- Integrasi HRIS/SSO perusahaan, kecuali disepakati kemudian.
- Koleksi data MCU, riwayat kesehatan, NIK, atau dokumen sensitif yang tidak diperlukan.
- Aplikasi native Android/iOS, wajib offline penuh, dan marketplace event.

<a id="a4"></a>

### A.4 · Aktor dan hak akses

| Area | Visitor | Participant | Registration Staff | Mission Judge | Event Admin | Super Admin |
|---|---|---|---|---|---|---|
| Informasi publik dan klasemen yang dipublikasikan | Ya | Ya | Ya | Ya | Ya | Ya |
| Registrasi / akun sendiri | Daftar | Ya | — | — | — | — |
| Profil dan tiket sendiri | — | Ya | — | — | — | — |
| Informasi tim/jadwal sendiri | — | Ya | — | Jadwal penugasan | Ya | Ya |
| Verifikasi peserta, approval, penolakan | — | — | — | — | Ya | Ya |
| Check-in/scanner dan lookup terbatas | — | — | Ya | — | Ya | Ya |
| Buat/edit/publish tim dan jadwal | — | — | — | — | Ya | Ya |
| Input skor | — | — | — | Misi/sesi ditugaskan | Pengawasan/koreksi berwenang | Ya |
| Finalisasi hasil / buka ulang skor | — | — | — | Submit skor sendiri | Ya | Ya |
| Reports/export dan audit | — | — | — | Riwayat skor sendiri | Ya (event sendiri) | Ya |
| Konfigurasi event dan staf | — | — | — | — | Ya (sesuai batas) | Ya |
| Kelola hak akses privileged/super admin | — | — | — | — | — | Ya |

- Live Display adalah halaman tampilan baca-saja, bukan role akun.
- Role ditetapkan oleh admin; peserta tidak dapat memilih role istimewa saat registrasi.
- Semua batasan akses berlaku di backend terhadap data, bukan hanya menyembunyikan tombol.
- Staff hanya melihat informasi minimum yang dibutuhkan untuk check-in; juri hanya melihat tim, sesi, rubrik, dan data terkait penilaian.
- Event Admin tidak dapat menaikkan dirinya atau akun lain menjadi Super Admin.
- Akun staff/juri dibuat atau diundang oleh admin, bukan melalui form pendaftaran peserta.

<a id="a5"></a>

### A.5 · End-to-end flow

```mermaid
flowchart TD
    A[Admin membuat dan publish event] --> B[Registrasi dibuka]
    B --> C[Peserta membuat akun]
    C --> D[Verifikasi email]
    D --> C2[Isi dan submit form registrasi]
    C2 --> E[Pending review]
    E --> F{Kelayakan peserta}
    F -->|Tidak memenuhi syarat| G[Rejected dengan alasan]
    F -->|Memenuhi syarat| H{Kuota tersedia}
    H -->|Tidak| I[Waitlisted]
    I -->|Slot kosong dan memenuhi syarat| H
    H -->|Ya| J[Approved dan QR ticket aktif]
    J --> K[Admin generate dan review tim]
    K --> L[Publish tim dan jadwal]
    L --> M[Peserta melihat tim, jadwal, tiket]
    M --> N[Check-in oleh petugas]
    N --> O[Tim mengikuti empat misi]
    O --> P[Juri input dan finalisasi skor]
    P --> Q[Leaderboard sementara]
    Q --> R[Admin validasi dan publish hasil final]
    R --> S[Export, close, archive]
```

#### A.5.1 Perjalanan peserta

1. Menerima link event; membaca informasi, syarat, jadwal umum, dan permainan.
2. Membuat akun email/password dan memverifikasi email. Setelah akun terverifikasi, melengkapi form registrasi multi-step dan submit.
3. Login atau meneruskan sesi dan melihat status, nomor registrasi, serta informasi proses. Jika belum submit, portal menampilkan instruksi menyelesaikan pendaftaran.
4. Jika approved, QR e-ticket muncul. Jika pending, rejected, waitlisted, atau cancelled, portal menyampaikan status dan tindakan yang tersedia, bukan tiket aktif.
5. Menunggu hasil pembentukan tim; tim baru terlihat setelah publish.
6. Melihat anggota, ketua, dan jadwal setelah informasi dipublikasikan.
7. Datang ke venue, menunjukkan QR, dan melihat status checked-in setelah petugas memprosesnya.
8. Menjalani misi fisik sesuai rotasi; melihat progres tim dan skor yang telah dipublikasikan.
9. Melihat hasil final event selama periode akses yang ditetapkan panitia.

#### A.5.2 Perjalanan panitia dan juri

- Event Admin: draft event → konfigurasi → publish → review pendaftar → tutup registrasi → generate/review/publish tim → susun/publish jadwal → monitor check-in dan misi → validasi skor → publish hasil → export dan archive.
- Registration Staff: login → buka scanner → scan atau lookup tiket → periksa validitas dan identitas peserta sesuai SOP → konfirmasi check-in → lihat hasil.
- Mission Judge: login → lihat sesi yang ditugaskan → pilih tim → set misi berlangsung → selesai dan input skor → simpan draft → final submission → lihat riwayat.

<a id="a6"></a>

### A.6 · Status dan transisi

Status harus dipisahkan menurut domain agar perubahan satu modul tidak salah mengubah modul lain.

| Entitas | Status dan alur |
|---|---|
| Event | DRAFT → PUBLISHED → ONGOING → COMPLETED → ARCHIVED. Pembatalan event sebelum selesai memerlukan konfirmasi admin dan audit. |
| Registrasi event | NOT_OPEN → OPEN → CLOSED; mengikuti periode dan pengaturan admin; pembukaan ulang hanya terotorisasi sebelum event berlangsung. |
| Akun | UNVERIFIED → VERIFIED; akun dapat dinonaktifkan admin. |
| Pendaftaran | PENDING → APPROVED / REJECTED / WAITLISTED; WAITLISTED → APPROVED ketika dipromosikan; PENDING/WAITLISTED/APPROVED → CANCELLED sesuai periode dan aturan. |
| Tiket | Belum diterbitkan → ACTIVE → REVOKED (bila batal/tidak lagi berhak). |
| Kehadiran | NOT_CHECKED_IN → CHECKED_IN, atau ABSENT setelah check-in ditutup; koreksi hanya oleh admin berwenang + audit. |
| Team assignment | UNASSIGNED → DRAFT_ASSIGNED → PUBLISHED → LOCKED; koreksi setelah publish tunduk kontrol dan audit. |
| Jadwal | DRAFT → PUBLISHED; perubahan memerlukan pengecekan konflik dan pemberitahuan. |
| Pelaksanaan misi (tim × misi) | SCHEDULED → IN_PROGRESS → AWAITING_SCORE → COMPLETED; terminal alternatif DNS (tidak mengikuti) atau DQ (diskualifikasi), oleh admin berwenang dengan alasan. |
| Score | DRAFT → FINALIZED; reopen hanya oleh admin sebelum hasil final atau prosedur koreksi hasil yang terotorisasi. |
| Result | PROVISIONAL → FINAL; perubahan final memerlukan reopen/re-publish dengan audit dan pemberitahuan. |

Aturan: akun terverifikasi bukan berarti pendaftaran approved; tiket aktif bukan berarti sudah check-in; tim terpublikasi bukan berarti semua misi selesai. Status akhir yang tidak valid harus ditolak di backend.

<a id="a7"></a>

### A.7 · Functional requirements dan acceptance criteria

#### A.7.1 Event configuration & public website

| ID | Requirement | Acceptance criteria |
|---|---|---|
| EVT-01 | Admin mengatur nama, deskripsi, lokasi, tanggal, timezone, kapasitas, ukuran tim, periode registrasi, permainan, branding, dan informasi lain. | Draft bisa disimpan; nilai kapasitas/durasi/tanggal tidak valid ditolak. |
| EVT-02 | Publish/close/archive event sesuai izin dan lifecycle. | Draft tidak muncul di publik; registrasi closed menolak submit baru; arsip baca-saja untuk operasi normal. |
| PUB-01 | Landing page informasi, aturan permainan, jadwal umum, FAQ, CTA register/login, dan klasemen publik ketika tersedia. | Informasi berasal dari konfigurasi atau konten yang dipublikasikan; tidak menampilkan data kontak pribadi. |
| PUB-02 | Tampilkan kuota publik berdasarkan peserta approved, atau status penuh sesuai kebijakan. | Nilai konsisten dengan perhitungan backend; tidak tampil negatif. Pending tidak dianggap slot terkonfirmasi. |

#### A.7.2 Registration & authentication

Onboarding dua tahap: pembuatan akun dan verifikasi email melalui layanan autentikasi, lalu form registrasi berisi nama lengkap, nomor pekerja, departemen, WhatsApp, persetujuan ketentuan, area kerja opsional, dan preferensi tim opsional. Email berasal dari akun terverifikasi dan tidak dapat diedit bebas pada form. Password + konfirmasi hanya pada tahap akun, bukan data registrasi. Ukuran merchandise bukan P0.

| ID | Requirement | Acceptance criteria |
|---|---|---|
| REG-01 | Form multi-step yang responsif dengan review sebelum submit. | Kolom wajib kosong/invalid menampilkan error yang membantu; input valid dapat disubmit. |
| REG-02 | Buat akun, verifikasi email, dan submit pendaftaran secara terpisah; nomor registrasi unik. | Akun terverifikasi tanpa pendaftaran dapat melanjutkan form; submit sebelum verifikasi ditolak. Kegagalan registrasi dapat diulang tanpa membuat akun atau pendaftaran ganda. |
| REG-03 | Pencegahan duplikasi nomor pekerja dan pendaftaran per akun per event. | ID pekerja yang dinormalisasi sama ditolak pada event yang sama; email unik untuk identitas akun; pengiriman bersamaan tidak menduplikasi data. |
| REG-04 | Penanganan registrasi tertutup. | Submit ditolak server jika di luar periode/telah ditutup, walaupun form sudah terbuka. |
| AUTH-01 | Login, logout, pemulihan password, sesi aman. | Kredensial dikelola autentikasi yang aman; tidak ada password plaintext di tabel aplikasi/log/export; akun nonaktif tidak dapat mengakses fitur terproteksi. |
| AUTH-02 | Proteksi halaman, API/operasi backend berdasarkan role dan kepemilikan data. | Peserta A gagal membaca tiket/pengaturan privat peserta B; staff tanpa hak admin gagal mengubah skor. |
| REG-05 | Peserta dapat memperbarui profil terbatas. | Nama/ID kerja yang memengaruhi verifikasi wajib perubahan terkontrol; email baru diverifikasi; data kontak yang diizinkan bisa diubah tanpa mengubah skor/tiket. |

#### A.7.3 Verification, queue & participant management

| ID | Requirement | Acceptance criteria |
|---|---|---|
| APR-01 | Admin melihat daftar dan detail pendaftaran, pencarian, filter, pagination, status dan waktu. | Pendaftaran muncul sesuai status; hasil filter dan statistik menggunakan sumber yang sama. |
| APR-02 | Admin memeriksa data karyawan secara manual terhadap daftar/rujukan perusahaan yang sah. | Pendaftaran approved hanya untuk akun terverifikasi dan data yang dinilai layak; alasan penolakan tercatat dan tampil secara tepat kepada peserta. |
| APR-03 | Approval mempertimbangkan kapasitas secara atomik. | Dua approval bersamaan ketika tinggal satu slot tidak melebihi kapasitas; calon yang layak tetapi penuh menjadi waitlisted. |
| APR-04 | Waiting list dan promosi. | Kandidat memenuhi syarat diurutkan menurut waktu masuk waitlist; admin dapat mempromosikan kandidat pertama yang eligible saat slot tersedia sebelum cutoff. Pengecualian harus beralasan dan diaudit. |
| APR-05 | Pembatalan/koreksi pendaftaran. | Approved yang dibatalkan kehilangan tiket aktif dan slot sesuai aturan; jika sudah masuk tim/jadwal, sistem menandai kebutuhan penyesuaian dan tidak menghapus riwayat skor. |
| ADM-01 | Admin overview menampilkan jumlah pendaftar per status, kapasitas, tim, check-in, dan progres misi. | Angka dihitung dari data sebenarnya, bukan mock; empty/loading/error state tersedia. |

#### A.7.4 Smart Team Generator

| ID | Requirement | Acceptance criteria |
|---|---|---|
| TEAM-01 | Admin mengatur maksimum anggota dan metode balanced/random; generator hanya memakai peserta approved eligible. | Draft pembagian mencakup seluruh peserta eligible tepat sekali; batas kapasitas tidak dilanggar; pending/waitlisted tidak disertakan. |
| TEAM-02 | Balanced assignment memprioritaskan variasi departemen dan jumlah anggota yang merata. | Selisih ukuran tim target maksimal satu jika semua peserta dibagi; sebaran departemen dioptimalkan sejauh data memungkinkan; hasil bisa direproduksi dengan seed audit jika diperlukan. |
| TEAM-03 | Manual adjustment: pindah/tukar anggota, nama/warna tim, ketua. | Perubahan yang menduplikasi anggota atau melebihi ukuran ditolak; ketua harus anggota tim. |
| TEAM-04 | Generate ulang dan review draft. | Regenerate memerlukan konfirmasi; tidak mengganti tim published/locked secara diam-diam; preview jumlah tim, ukuran dan potensi ketimpangan tersedia. |
| TEAM-05 | Publish tim setelah validasi, lock sebelum kompetisi. | Peserta hanya melihat tim published; hasil publish konsisten; perubahan tim setelah publish diaudit. |
| TEAM-06 | Menangani peserta batal/promosi waitlist sebelum lock. | Sistem menampilkan konflik/anggota kosong dan mengizinkan perubahan terkontrol. Setelah lock, perubahan hanya dengan hak admin khusus dan alasan, tanpa memindahkan skor historis otomatis. |

Contoh: jika 197 peserta dan maksimal 5 anggota, target 40 tim berisi 37 tim × 5 dan 3 tim × 4. Baseline minimum 4 dan maksimum 5 orang. Jika komposisi yang memenuhi batas tidak mungkin (mis. 6–7 peserta), publish diblokir sampai admin menyelesaikan daftar eligible atau mengubah aturan secara resmi sebelum event. Aturan fairness perlu divalidasi dalam briefing panitia.

#### A.7.5 Participant portal & e-ticket

| ID | Requirement | Acceptance criteria |
|---|---|---|
| PRT-01 | Dashboard pribadi: status, registrasi, profil, tim, tiket, jadwal, progres, hasil, pengumuman. | Data hanya milik akun/tim yang berhak; kartu fitur belum tersedia memberi penjelasan, bukan data palsu. |
| TKT-01 | E-ticket otomatis diterbitkan setelah approved. | Satu tiket aktif per registrasi; nomor tiket unik; gagal penerbitan dapat diulang secara aman tanpa tiket duplikat. |
| TKT-02 | QR berisi token acak/opaque yang divalidasi server. | QR tidak memuat password, email, WhatsApp atau identitas lengkap; tidak aktif untuk peserta yang batal/ditolak. |
| TKT-03 | Tiket dapat ditampilkan dari perangkat mobile. | QR mudah dibaca, identitas ringkas tersedia bagi peserta; tidak bergantung pada tim/jadwal sudah dipublish. |
| PRT-02 | Tim dan jadwal dipisahkan status publikasinya. | Draft tidak terlihat peserta; perubahan jadwal yang dipublish ditampilkan dengan jelas. |

#### A.7.6 Attendance & check-in

| ID | Requirement | Acceptance criteria |
|---|---|---|
| CHK-01 | Petugas membuka scanner QR melalui browser dengan izin kamera. | Token valid mengembalikan data minimum peserta dan status; petugas mengonfirmasi kehadiran sesuai SOP. |
| CHK-02 | Fallback lookup manual menggunakan nomor tiket/registrasi. | Petugas authorized dapat mencari dan konfirmasi; aturan validitas serta anti-duplikasi sama dengan scan. |
| CHK-03 | Cegah check-in ganda. | Scan/konfirmasi berulang atau bersamaan tidak membuat catatan hadir tambahan; tampilkan waktu check-in pertama. |
| CHK-04 | Validasi tiket, event, periode dan registrasi. | Token tidak dikenal, revoked, event berbeda, belum approved, atau di luar periode ditolak dengan pesan yang sesuai. |
| CHK-05 | Koreksi dan no-show setelah cutoff. | Admin bisa koreksi dengan alasan dan audit; peserta eligible yang tidak hadir dapat ditandai absent tanpa mengubah status approval. |

#### A.7.7 Mission & scheduling

| ID | Requirement | Acceptance criteria |
|---|---|---|
| MIS-01 | Admin kelola misi, zona, aturan, rubric scoring, durasi, dan kapasitas arena. | Misi valid memiliki nama, durasi dan bobot maksimum; total kriteria sesuai batas skor; perubahan rubrik setelah kompetisi dimulai dibatasi. |
| SCH-01 | Admin buat sesi dan rotasi tim; dapat menggunakan template rotasi. | Tim mendapat satu sesi untuk setiap misi; tidak ada jadwal tim bertabrakan dan kapasitas arena tidak terlampaui. |
| SCH-02 | Penugasan juri per sesi/misi. | Juri yang dijadwalkan tidak memiliki penugasan simultan yang melebihi kapasitas tugas yang ditetapkan; juri tidak dapat input sesi di luar izin. |
| SCH-03 | Publish jadwal dan revisi. | Validasi konflik dilakukan sebelum publish; revisi setelah publish dicatat dan ditampilkan kepada peserta/juri terkait. |
| MIS-02 | Kelola progres sesi/tim. | Juri berwenang dapat memulai/mengakhiri misi; perubahan tunduk state machine; status DNS dicatat sesuai ketentuan. |

#### A.7.8 Scoring & leaderboard

| ID | Requirement | Acceptance criteria |
|---|---|---|
| SCR-01 | Juri input nilai per kriteria dan draft untuk tim/sesi ditugaskan. | Angka wajib dalam rentang masing-masing kriteria; backend menghitung total dan memvalidasi maksimum. |
| SCR-02 | Final submission skor. | Satu skor resmi per tim per misi; draft tidak dihitung dalam leaderboard; submit memerlukan data rubrik lengkap; pengiriman ulang aman. |
| SCR-03 | Koreksi score final. | Admin berwenang reopen dengan alasan, simpan riwayat nilai lama, nilai baru, aktor dan timestamp; hasil final yang sudah diumumkan harus direvisi dan dipublish kembali secara eksplisit. |
| LDB-01 | Leaderboard sementara otomatis dari skor final yang valid. | Total sesuai penjumlahan; indikator misi dinilai/total misi terlihat; tidak menganggap misi belum dinilai sebagai nol final. |
| LDB-02 | Finalisasi leaderboard. | Seluruh outcome misi tiap tim (skor atau DNS sesuai kebijakan) harus lengkap; admin validasi dan publish hasil final. |
| LDB-03 | Tie-breaker konsisten. | Urut total menurun, lalu Mind Maze menurun, selanjutnya ranking bersama jika masih seri. Tim incomplete/DNS/DQ tidak diberi ranking final. |

#### A.7.9 Reports, settings & audit

| ID | Requirement | Acceptance criteria |
|---|---|---|
| REP-01 | Export peserta, status, tim, attendance, jadwal, skor dan hasil final. | CSV/XLSX dapat dibuka; header dan isi sesuai filter; akun tanpa hak export ditolak; password/token QR tidak diexport. |
| REP-02 | Ringkasan operasional. | Total peserta approved, hadir, belum hadir, jumlah tim dan progres misi dapat direkonsiliasi terhadap data sumber. |
| STF-01 | Kelola akun staff/juri/role dan penugasan. | Hanya admin berwenang; perubahan privilege tercatat; akun dinonaktifkan kehilangan akses protected. |
| AUD-01 | Audit tindakan kritis. | Approval/reject/cancel/promotion, publish/lock tim atau jadwal, check-in correction, score final/reopen, publish hasil, perubahan role, dan export mencatat aktor, waktu, tindakan, objek, perubahan relevan serta alasan bila diwajibkan. |
| ANC-01 | Pengumuman dasar panitia dalam participant portal. | Draft tidak terlihat; pengumuman published tampil untuk audience yang ditentukan; tidak perlu integrasi pesan eksternal untuk V1. |
| CLS-01 | Close dan archive event. | Hasil final tersimpan; laporan dapat diakses sesuai izin; operasi normal tidak dapat mengedit arsip. |

<a id="a8"></a>

### A.8 · Game design & event operation

Permainan berlangsung fisik, bukan fitur game online pada V1. Portal juri mencatat hasil sesuai rubrik yang sudah diumumkan.

| Misi | Tantangan | Rubrik skor usulan | Durasi |
|---|---|---|---|
| Mind Maze | Pecahkan rangkaian teka-teki dan kode rahasia | Ketepatan 40, kecepatan 30, kerja sama 20, kepatuhan 10 | 20 menit |
| Build Lab | Bangun menara dari material seragam yang mampu menopang benda ringan | Stabilitas 40, tinggi 30, kreativitas 20, kolaborasi 10 | 20 menit |
| Brain Blitz | Jawab 20 pertanyaan dengan cakupan setara | 5 poin tiap jawaban benar; 0 salah/tidak menjawab | 20 menit |
| Strategy Room | Kelola 100 resource points untuk menyelesaikan skenario dan presentasi | Efektivitas 40, pengelolaan 30, argumentasi 20, kolaborasi 10 | 20 menit |

Rubrik terukur perlu disepakati: konversi waktu ke poin, tinggi/stabilitas, definisi setiap tingkat penilaian subjektif, kunci kuis, dan skenario strategi. Semua tim memperoleh perlengkapan, waktu, serta tingkat kesulitan yang setara. Juri mendapatkan briefing dan contoh penilaian. Peraturan untuk tim tidak lengkap/no-show, keterlambatan, pelanggaran, remedial, dan diskualifikasi harus diumumkan sebelum kompetisi.

Contoh 40 tim: 2 batch × 20 tim. Tiap batch terdiri dari 4 grup rotasi × 5 tim. Tiap arena melayani 5 tim secara paralel (membutuhkan ruang, perlengkapan, dan petugas/juri yang cukup). Empat ronde masing-masing 20 menit + 5 menit transisi = sekitar 100 menit per batch.

| Ronde | Grup A | Grup B | Grup C | Grup D |
|---|---|---|---|---|
| 1 | Mind Maze | Build Lab | Brain Blitz | Strategy Room |
| 2 | Build Lab | Brain Blitz | Strategy Room | Mind Maze |
| 3 | Brain Blitz | Strategy Room | Mind Maze | Build Lab |
| 4 | Strategy Room | Mind Maze | Build Lab | Brain Blitz |

Total skor resmi = jumlah skor empat misi (maks. 400). Contoh: 95 + 90 + 100 + 100 = 385. Leaderboard sementara dapat membandingkan total saat penyelesaian berbeda, tetapi harus menunjukkan jumlah misi yang telah dinilai dan label PROVISIONAL. DNS berarti tidak mengikuti misi; DQ berarti diskualifikasi. Keduanya outcome eksplisit, bukan skor nol. Tim dengan salah satu outcome DNS/DQ tidak berhak ranking final, tetapi tetap ditampilkan terpisah dan memiliki riwayat skor misi yang sah. Ranking bersama digunakan setelah tie-break Mind Maze; jumlah hadiah jika seri perlu persetujuan penyelenggara.

#### A.8.1 Operational game briefs dan rubrik detail (usulan untuk simulasi / review)

Rubrik bobot di A.8 adalah baseline asli; metode objektif berikut **usulan** agar prototype dan test data bisa konsisten. Penyelenggara wajib mengesahkan materi, panduan juri, alat, kapasitas, prosedur safety, waktu dan standar penilaian sebelum digunakan sungguhan. Tidak mengimplementasikan game engine atau timer sinkron pada P0. Sistem menyimpan rubrik yang terversi; juri mencatat poin atau jumlah jawaban benar sesuai konfigurasi. Konversi demo di bawah merupakan cara latihan, bukan peraturan resmi.

| Misi | Tujuan dan kegiatan peserta | Alat/hasil yang dinilai |
|---|---|---|
| Mind Maze | Anggota mendapat petunjuk berbeda, menyusun informasi, berdiskusi dan menyerahkan satu jawaban tim. 20 menit baseline; tidak ada kegiatan fisik berbahaya | Paket puzzle/kartu identik, answer sheet, waktu resmi fasilitator. Juri menilai benar/tuntas, waktu, kolaborasi, kepatuhan |
| Build Lab | Tim menyusun model menara meja dari material seragam yang disediakan; menguji stabilitas dalam kondisi yang ditetapkan fasilitator | Material ringan, meja, alat ukur, instruksi beban aman yang disetujui penyelenggara. Juri menilai stabilitas, tinggi, kreativitas, kolaborasi |
| Brain Blitz | Tim mendiskusikan 20 pertanyaan dengan cakupan setara dalam satu set; satu jawaban tim per soal | Lembar soal/jawaban, kunci yang telah ditetapkan, alat tulis; hasil benar 0–20, bukan input total |
| Strategy Room | Tim menyelesaikan skenario logistik/perencanaan hipotetis dengan anggaran 100 unit sumber daya; memberi alasan dan presentasi singkat | Kartu skenario, token anggaran, template alokasi, checklist hasil dan rubric; unit anggaran berbeda dari poin misi |

**Mind Maze (maks.100).** Usulan demo: 4 sub-puzzle masing-masing 10 poin benar (0 jika salah/tidak selesai, maks 40), speed bonus hanya untuk tim dengan jawaban lengkap pada waktu resmi; 30 jika t ≤5 menit, 24 jika 5<t≤8, 18 jika 8<t≤11, 12 jika 11<t≤14, 6 jika 14<t≤17, 0 jika >17/unfinished. Fasilitator menentukan timestamp mulai/selesai; juri tidak menebak. Kerja sama 0/5/10/15/20 menurut 0–4 indikator (semua anggota terlibat, pembagian peran, komunikasi, keputusan bersama). Kepatuhan 0/5/10 menurut dua indikator aturan yang diumumkan. Jumlah integer, max 100. Contoh demo: 40+18+15+10=83.

**Build Lab (maks.100).** Usulan demo stabilitas 0/10/20/30/40 dari 0–4 kriteria pengujian standar yang semua tim jalani identik; kriteria harus ditentukan koordinator venue, bukan di-hardcode oleh engineer. Tinggi: gunakan tinggi tercatat dan target ukur yang diatur/diapprove, poin = min(30, floor(30 × tinggi_valid / target_tinggi)) jika hasil memenuhi syarat uji yang disahkan, 0 jika tidak valid; target tidak boleh 0. Kreativitas 0–20 (empat indikator desain/solusi original + pemanfaatan material, masing-masing 0/5); kolaborasi 0–10 (dua indikator 0/5). Contoh 40+24+15+10=89. Jangan menerapkan beban, ukuran atau aktivitas berisiko dari spesifikasi software ini.

**Brain Blitz (maks.100).** Dua puluh pertanyaan, benar=5, salah/tidak menjawab=0; no negative marks. correct_count integer 0..20, poin=5×correct_count, computed by server. Contoh 17 benar=85; 0 benar=0 valid; kosong bukan 0; 21 ditolak. Tidak ada bonus waktu atau tie-break khusus kuis. Materi kuis harus setara antar batch, kunci tidak dibuka ke peserta saat kompetisi.

**Strategy Room (maks.100).** Usulan empat indikator efektivitas masing-masing 0/10 (tujuan skenario, coverage prioritas, kendala utama, hasil terukur); pengelolaan sumber daya tiga indikator masing-masing 0/10 (anggaran ≤100, alokasi masuk akal, rencana cadangan); argumentasi empat indikator masing-masing 0/5 (jelas, terhubung data skenario, trade-off, jawaban tanya jawab); kolaborasi dua indikator masing-masing 0/5 (partisipasi dan keputusan bersama). Contoh 30+30+15+10=85. Aturan konsekuensi overbudget harus disahkan; jangan otomatis mendiskualifikasi hanya dari contoh ini.

Untuk tiga rubrik selain Brain Blitz, UI juri tetap memasukkan integer per kriteria (sesuai B.7.6). Fasilitator/rubric sheet yang disahkan memandu konversi bukti lapangan. Jangan menambah kolom angka sensor/timing otomatis atau menghitung dari model di client tanpa ADR dan requirement baru. Untuk Brain Blitz, simpan count yang sah dan poin derived atau representasi ekuivalen yang tervalidasi agar hasil bisa diaudit. DNS/DQ berbeda dari skor 0, ditetapkan lewat prosedur admin beralasan. Juri beri nilai hanya tim/misi yang ditugaskan; draft tidak publik, finalize authoritative.

#### A.8.2 Scenario testing leaderboard (data fiktif)

| Tim | Mind Maze | Build Lab | Brain Blitz | Strategy Room | Total | Peringkat final |
|---|---:|---:|---:|---:|---:|---|
| Aruna | 95 | 85 | 90 | 90 | 360 | 1 |
| Banyu | 95 | 80 | 95 | 90 | 360 | 1 |
| Cakra | 93 | 87 | 90 | 90 | 360 | 3 |
| Damar | 90 | 90 | 85 | 85 | 350 | 4 |
| Embun | 100 | DNS | 100 | 100 | 300 sah | Tidak berperingkat |

Test final belum dapat diterbitkan jika satu outcome masih AWAITING_SCORE. Setelah semua terminal, ranking dengan SQL RANK berdasarkan total dan Mind Maze menghasilkan nilai yang sama seperti tabel. DNS/DQ ikut histori dan laporan, tidak masuk ranking. Jika reopen skor, publikasi terkait ditandai sedang review; draft tidak masuk hitung resmi. Tidak menggunakan nama tim/ID untuk memecah seri resmi.


<a id="a9"></a>

### A.9 · Information architecture

| Antarmuka | Halaman/fitur |
|---|---|
| Public | Home, About, Missions, General Schedule, Rules & FAQ, Register, Login, Published Leaderboard |
| Participant | Dashboard, Registration Status, My Profile, My Team, My Ticket, My Schedule, Mission Progress, Leaderboard, Announcements |
| Admin | Overview, Participants, Registration Queue, Teams, Missions, Schedule, Check-in, Scoring, Leaderboard, Reports, Announcements, Event Settings, Staff & Permissions, Activity Log |
| Staff | Check-in Scanner, Manual Lookup, Check-in History terbatas |
| Judge | Assigned Sessions, Team Detail, Scoring Form, Submission History |
| Live Display (P1) | Leaderboard, Upcoming Schedule, Announcements, Winners, optional Raffle |

Design UX: mobile-first pada participant/staff, desktop-friendly pada admin, identitas visual UNITERA yang berbeda dari referensi. Navigasi sesuai role. Setiap halaman daftar/form memiliki loading, empty, success, error, dan retry state yang relevan. Visual dan aksesibilitas warna dirinci di bagian D.

<a id="a10"></a>

### A.10 · Model data konseptual (bukan schema final)

| Entitas | Fungsi |
|---|---|
| Event & EventSettings | Metadata dan konfigurasi event |
| User, Profile, Role / Assignment | Identitas dan authorization |
| Registration | Pendaftaran user pada event beserta status |
| Ticket | Token tiket, identitas tiket, status keaktifan |
| CheckIn | Kehadiran individual dan aktor/waktu |
| Team, TeamMember | Tim, komposisi, captain, publication/lock |
| Mission, ScoringCriterion | Misi serta batas dan kriteria penilaian |
| MissionSession, TeamSchedule, JudgeAssignment | Slot arena, tim, dan penugasan |
| MissionOutcome, Score, ScoreDetail, ScoreRevision | Progres dan hasil resmi per tim-misi |
| Announcement | Konten panitia yang dipublikasikan |
| ResultPublication | Status dan snapshot hasil final untuk jejak publikasi |
| AuditLog | Jejak operasi kritis |

Relasi kunci: Event → Registrations/Teams/Missions; Registration → Ticket/CheckIn/TeamMembership; Team dan MissionSession → TeamSchedule; TeamSchedule → Outcome/Score; Score → ScoreDetails/Revisions. Seluruh relasi perlu dibatasi oleh event, constraint unik, dan aturan transaksi pada system design. Tidak menduplikasi total leaderboard tanpa strategi konsistensi yang jelas.

<a id="a11"></a>

### A.11 · Non-functional requirements

| ID | Aspek | Target/requirement baseline |
|---|---|---|
| NFR-01 | Responsive | Alur register/ticket/schedule/scanner diuji pada viewport mobile 360–430 px dan admin pada desktop; tidak terjadi horizontal overflow yang menghalangi aksi. |
| NFR-02 | Performance | Target awal p95 operasi baca utama ≤ 2 detik dan konfirmasi check-in ≤ 2 detik pada lingkungan staging dengan koneksi stabil dan skenario beban representatif; ukur sebelum production. |
| NFR-03 | Concurrency | Uji pendaftaran bersamaan, approval saat kuota tersisa satu, QR scan ganda, dan skor duplicate submission; tidak melanggar constraint. |
| NFR-04 | Security | Autentikasi aman, HTTPS di deployment, least privilege, validasi server-side, rate-limit operasi sensitif, secret tidak commit ke Git, proteksi terhadap akses lintas akun/event. |
| NFR-05 | Privacy | Minimum data pribadi; akses data pribadi sesuai peran; QR opaque; publik tidak menampilkan nomor pekerja/email/WA; kebijakan retensi dan penghapusan ditetapkan penyelenggara. |
| NFR-06 | Reliability | Operasi kritis atomic atau idempotent/recoverable; error yang dapat dipahami pengguna; retry tidak menggandakan transaksi. |
| NFR-07 | Accessibility | Label form, navigasi keyboard, fokus jelas, indikator status tidak hanya mengandalkan warna, kontras yang cukup, ukuran sentuh yang nyaman. |
| NFR-08 | Maintainability | Modul terpisah jelas, migrations terdokumentasi, test otomatis, lint/type checking, environment variables dan setup terdokumentasi. |
| NFR-09 | Backup/recovery | Cadangan database dan prosedur restore diuji sebelum event; backup tidak tersimpan pada lokasi publik; SOP check-in manual saat koneksi bermasalah. |
| NFR-10 | Observability | Log error dan tindakan kritis dapat ditinjau; tidak mencatat password/token QR mentah; monitoring deployment ditentukan pada system design. |
| NFR-11 | Time consistency | Timestamp backend konsisten (UTC untuk penyimpanan, timezone event untuk tampilan; baseline Asia/Jakarta). |

Target performa tersebut adalah target pengujian awal, bukan hasil benchmark. Rencana load test, kapasitas infrastruktur, biaya, serta target pemulihan final ditentukan pada design dan staging.

<a id="a12"></a>

### A.12 · User stories prioritas dan skenario UAT

| Persona | User story | UAT lulus jika |
|---|---|---|
| Peserta | Saya ingin mendaftar dan tahu status saya. | Registrasi valid dibuat satu kali dan portal menampilkan pending setelah verifikasi. |
| Peserta approved | Saya ingin tiket dan jadwal dari HP. | QR tersedia setelah approval; tim dan jadwal baru tampil setelah publish. |
| Event Admin | Saya ingin memverifikasi peserta tanpa melebihi kuota. | Approved tidak pernah > batas, termasuk saat dua approval serentak; pendaftar layak lainnya waitlisted. |
| Event Admin | Saya ingin membentuk tim lintas departemen. | Seluruh eligible peserta dibagi sekali; ukuran tim tidak melebihi batas; draft dapat ditinjau sebelum publish. |
| Petugas | Saya ingin check-in yang cepat dan tidak ganda. | Tiket valid tercatat sekali; scan kedua menampilkan check-in sebelumnya; token revoked ditolak. |
| Admin | Saya ingin jadwal bebas konflik. | Sistem menolak jadwal tumpang tindih atau sesi penuh. |
| Juri | Saya ingin memberi nilai sesuai rubrik. | Nilai invalid ditolak dan hanya juri ditugaskan dapat submit. |
| Peserta | Saya ingin hasil yang transparan. | Leaderboard menghitung hanya skor resmi dan menandai hasil sementara/final. |
| Penyelenggara | Saya ingin laporan yang benar. | Angka export dapat direkonsiliasi dari data sumber; data sensitif yang tidak perlu tidak diexport. |

#### Pengujian minimum tambahan

- Happy path: konfigurasi event → daftar → verifikasi → approve → ticket → tim → jadwal → check-in → misi → nilai → hasil final.
- Negative path: status pending/rejected, kuota penuh, closed registration, ID duplicat, cross-account access, forged/revoked QR, juri tidak berwenang, skor luar rentang, konflik jadwal, hasil belum lengkap.
- Edge case: 197 peserta, captain keluar, peserta batal setelah tim publish, peserta no-show, score reopen, scan concurrent, registrasi submit ulang setelah network error, sesi berubah setelah publish.
- Regression: perubahan tim tidak menghapus histori; hasil final tidak berubah tanpa prosedur resmi; export cocok dengan dashboard; perubahan role segera memengaruhi izin.
- Operational rehearsal: panitia mencoba alur venue menggunakan perangkat asli, scanner mobile, akun juri dan data demo; keputusan kelayakan jaringan/backup terdokumentasi.

<a id="a13"></a>

### A.13 · Success metrics

| Metrik | Target/definisi baseline |
|---|---|
| Registration completion | Ukur persentase peserta yang berhasil submit dari proses registrasi dimulai. Target awal ≥ 90% dalam UAT terkontrol. |
| Quota integrity | 0 approval melebihi kapasitas pada pengujian. |
| Team integrity | 100% peserta eligible yang dipublikasikan berada tepat satu tim; tidak ada tim melebihi kapasitas. |
| Attendance integrity | 0 check-in ganda; seluruh check-in sukses muncul di laporan. |
| Check-in operation | Target ≤ 2 detik respons sistem pada kondisi uji yang ditetapkan, tidak termasuk waktu membuka tiket atau pemeriksaan identitas manual. |
| Score integrity | Seluruh total dan ranking cocok dengan rekalkulasi independen; tidak ada nilai melebihi rubrik. |
| UAT | Semua skenario P0 lulus; tidak ada bug kritis/high terkait akses, duplikasi, atau integritas data sebelum live. |

<a id="a14"></a>

### A.14 · Development approach (phase diputuskan bersama)

Semua P0 perlu tercakup dan dapat diuji dari awal sampai akhir. Tidak ada penomoran milestone final di PRD ini. Gunakan dependency graph, template dan prompt dalam [E](#planning) untuk menyusun phase berdasarkan workspace aktual dan review owner. Selesaikan vertical slice sampai dapat diuji; audit dan authorization dibangun bersama operasi yang memerlukannya.

<a id="a15"></a>

### A.15 · Risiko dan mitigasi

| Risiko | Mitigasi |
|---|---|
| Scope creep dan perubahan business logic | PRD baseline, decision log, perubahan melalui persetujuan dan update acceptance criteria |
| Generator tidak seimbang | Preview sebaran, algoritma sederhana, penyesuaian manual, verifikasi fairness |
| Tiket dipindahtangankan | Token unik, validasi aktif, pemeriksaan identitas oleh petugas sesuai SOP |
| Koneksi venue tidak stabil | Rehearsal jaringan dan fallback manual terotorisasi; rekonsiliasi dengan audit, tanpa mengklaim offline penuh |
| Bias atau ketidakadilan penilaian | Rubrik objektif, briefing juri, kunci penilaian, revisi dengan audit |
| Antrean/overbooking dan benturan jadwal | Constraint, transaksi, idempotence, validasi kapasitas dan konflik |
| Akses data berlebihan | Least privilege, test otorisasi, data minimization, retensi dan akses export |
| Perilaku AI coding tidak konsisten | AGENTS.md dan docs sebagai acuan, task kecil, test dan review diff, commit tiap slice |

<a id="a16"></a>

### A.16 · Requirement baseline dan decision log

Konsep serta tech stack disetujui pemilik project. Untuk melanjutkan design dan development studi kasus tanpa menunggu event nyata, keputusan di bawah digunakan sebagai baseline engineering; konfigurasi operasional yang belum dipastikan ditandai sebagai gate sebelum production. Tidak ada klaim bahwa perusahaan/venue tertentu sudah menjadi penyelenggara.

| ID | Keputusan baseline development | Status akhir |
|---|---|---|
| D-01 | Satu event aktif versi V1; 200 peserta approved, venue/tanggal fiktif untuk demo; empat misi fisik, durasi 20 menit + 5 menit transisi, kapasitas arena configurable. | Baseline; tanggal, venue, juri dan kapasitas paralel wajib dikonfirmasi sebelum live. |
| D-02 | Karyawan internal; akun email/password terverifikasi terlebih dahulu, lalu form registrasi individual; approval manual berdasarkan rujukan daftar karyawan resmi. Tanpa SSO/HRIS di V1. | Baseline; daftar/otoritas pemeriksa nyata perlu disediakan panitia. |
| D-03 | Smart team generator: department balancing, maksimum 5 dan minimum 4 per tim, manual review, captain, publish lalu lock. Semua peserta approved eligible harus teralokasi; jika pembagian valid mustahil, blokir publish. Minimum 4 anggota checked-in untuk berkompetisi; tim kurang anggota ditandai tidak eligible, misi yang tidak diikuti berstatus DNS. | Baseline; fairness dan aturan tim tidak lengkap wajib disetujui sebelum publikasi aturan. |
| D-04 | Admin mengatur periode daftar, approval/queue cutoff, team lock, check-in dan event. Kuota terkonfirmasi = approved; waitlist FIFO waktu masuk dan ID sebagai tie-break, manual promotion sebelum cutoff dan lock. Approval/promotion diblokir setelah lock; setiap exception perlu aturan baru. | Baseline; waktu nyata wajib dikonfirmasi. |
| D-05 | Empat misi 100 poin, skor integer per kriteria. Brain Blitz = jumlah benar × 5. Final submission per tim/misi. Ranking final hanya tim yang eligible dan empat skor resmi; total menurun, Mind Maze menurun, lalu shared rank (1,1,3). DNS/DQ eksplisit, tanpa penyamaran sebagai 0. | Baseline; rubrik terukur, implementasi fairness, prosedur DNS/DQ dan hadiah seri wajib disetujui sebelum event. |
| D-06 | Data wajib: nama, ID pekerja, departemen, email terverifikasi, WA, consent + versi ketentuan. Area/preferensi opsional. Tidak menyimpan MCU atau NIK. Akses dan laporan sesuai role. | Baseline; kebijakan retention/privacy, consent wording, pemilik akses dan periode portal wajib disetujui sebelum production. |
| D-07 | P0 seluruh alur registrasi sampai laporan; Live Display TV, raffle, merchandise lanjutan dan digital game tetap P1; SaaS multi-tenant P2. | Baseline. |
| D-08 | Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, PostgreSQL via Supabase, Supabase Auth/Storage bila dibutuhkan, Vitest, Playwright, Git/GitHub, Vercel. Modular monolith. | Tech stack disetujui user; versi package, tier hosting, biaya, SMTP, backup/recovery dan load target divalidasi sebelum live. |

#### Aturan tambahan untuk konsistensi
- Pengisian form setelah email terverifikasi menghindari penyimpanan draft PII pada akun Auth. Akun yang belum menyelesaikan form tetap dapat melanjutkan.
- Approval otomatis menerbitkan tiket di transaksi yang sama. Pembatalan merevoke tiket. Tidak ada tiket aktif tanpa registrasi approved.
- Registrasi ditutup sebelum finalisasi tim; admin dapat menyelesaikan pending/queue hingga cutoff sebelum lock. Regenerate tim hanya untuk draft; perubahan published memerlukan audit dan revalidasi jadwal. Setelah lock, koreksi luar biasa tidak boleh mengubah histori skor.
- Sebelum hasil final, semua tim/misi harus punya outcome terminal: COMPLETED dengan skor resmi, DNS atau DQ dengan alasan. Tim incomplete/DNS/DQ tidak ikut pemeringkatan final; leaderboard sementara menampilkan jumlah misi dinilai.
- Klasemen publik hanya nama tim, skor agregat, jumlah misi dan status hasil. Pengumuman hasil final disimpan sebagai snapshot; revisi memerlukan reopen serta re-publish eksplisit.
- Email verifikasi/reset/invite adalah bagian P0 authentication, bukan notifikasi event otomatis P1.
- Perubahan baseline requirement wajib dicatat dengan alasan, dampak, persetujuan product owner, serta update acceptance criteria dan dokumen teknis.

#### Gate production
Konfirmasi event nyata, kebijakan karyawan eligible, cutoff, aturan permainan dan hadiah, kapasitas venue, penugasan juri, data privacy/retention, domain dan SMTP, anggaran infrastruktur, backup/restore, rehearsal scanner dan UAT. Sampai itu selesai, UNITERA hanya development/staging dengan data fiktif.

<a id="a17"></a>

### A.17 · Cara menggunakan dokumen ini di Codex

Bagian A.16 adalah baseline produk; B merupakan kontrak teknis; C dan D merupakan spesifikasi pengalaman. Semua terintegrasi di dalam file ini. Untuk setiap task, sebutkan ID, konteks, scope, acceptance criteria, test, dan laporan hasil. Bila ada conflict atau keputusan terbuka, minta persetujuan owner. Gunakan [E](#planning) untuk phase planning bersama owner. Jangan membuat PRD/architecture alternatif dan jangan coding sebelum rencana disetujui.

---

<a id="teknis"></a>

## Lampiran B · Kontrak teknis dan arsitektur

Rencana implementasi. Gunakan [B.5](#b5) untuk data, [B.7](#b7) untuk transaksi dan [B.9](#b9) untuk API. Contoh payload dan struktur direktori adalah rancangan.

- [B.1 · Executive architecture](#b1)
- [B.2 · Stack dan architecture decisions (ADR)](#b2)
- [B.3 · System boundaries & module map](#b3)
- [B.4 · User journey, status dan state guards](#b4)
- [B.5 · Database design](#b5)
- [B.6 · Trust boundary and authorization](#b6)
- [B.7 · Atomic business workflows and invariants](#b7)
- [B.8 · Application route plan](#b8)
- [B.9 · API contract (REST-style BFF)](#b9)
- [B.10 · Repository and code organization proposal](#b10)
- [B.11 · Deployment + environment plan](#b11)
- [B.12 · Test strategy & acceptance gates](#b12)
- [B.13 · Implementation approach for Codex](#b13)
- [B.14 · Remaining decisions and handoff](#b14)
- [B.15 · Official technical references consulted](#b15)


**Tagline:** Unite. Challenge. Achieve.  
**Sumber baseline:** System Design & Architecture 1.0, dikonsolidasikan di PRD 2.0  
**Tanggal:** 19 Desember 2026  
**Product contract:** Bagian A dalam file ini (terutama A.16)  
**Status:** Desain, belum implementasi atau benchmark. Tech stack disepakati; detail operasional production masih memerlukan sign-off.

<a id="b1"></a>

### B.1 · Executive architecture

UNITERA mengelola satu event corporate team-building aktif pada V1: registrasi karyawan, approval/waitlist, tiket QR, smart team generator, rotasi empat misi fisik, check-in, penilaian juri, klasemen, laporan dan audit. Platform tetap event-scoped agar konfigurasi dapat digunakan kembali, namun tidak menjalankan SaaS multi-tenant.

**Pilihan arsitektur:** modular monolith, Next.js App Router sebagai web application dan backend-for-frontend (BFF), PostgreSQL melalui Supabase sebagai authoritative data store, Supabase Auth untuk identitas, Vercel untuk deployment. Tidak ada microservices, message broker, atau WebSocket server khusus di P0.

**Prinsip:** frontend tidak menentukan kebenaran bisnis; backend memeriksa identity, permission dan state; transaksi PostgreSQL menegakkan invariant data. Tidak ada statistik atau skor dari dummy data di production.

```mermaid
flowchart TB
    subgraph Clients[Browser]
      V[Public visitor]
      P[Participant mobile]
      A[Admin desktop]
      S[Staff scanner]
      J[Judge mobile or desktop]
    end
    V --> WEB
    P --> WEB
    A --> WEB
    S --> WEB
    J --> WEB
    subgraph App[Vercel - Next.js App Router]
      WEB[Public and protected pages]
      BFF[Route Handlers / JSON API]
      DAL[Server-only domain services / DAL]
      WEB --> DAL
      WEB --> BFF
      BFF --> DAL
      DAL --> REG[Registration and ticket]
      DAL --> OPS[Teams, missions, schedules]
      DAL --> SCORE[Attendance, scores, reports]
    end
    DAL --> AUTH[Supabase Auth - verified identity]
    REG --> RPC[Scoped database RPC]
    OPS --> RPC
    SCORE --> RPC
    RPC --> DB[(PostgreSQL - private event data)]
    DB --> AUDIT[(Audit and published results)]
    AUTH --> SMTP[Custom SMTP - before production]
```

#### B.1.1 Responsibilities

| Layer | Tanggung jawab |
|---|---|
| UI | Render state, form feedback, scanner camera, responsive layout, accessibility; bukan authority |
| Next.js pages | Public rendering, server-render protected data through DAL, role-specific layout |
| Route handlers | Parse request, validate schema, authenticate, authorize, origin/CSRF check, rate limit, call service, map error dan response DTO |
| Domain services | Orkestrasi use case, calculate team preview, data normalization, permission helpers, error mapping; tidak membuat mutasi terpisah yang seharusnya atomic |
| Database RPC | Authorization ulang menggunakan actor aktual, lock, constraint, validasi domain, transaksi, audit |
| PostgreSQL | Source of truth, relational integrity, query aggregates, version history |
| Supabase Auth | Signup, email verification, login, password reset, invite, session |
| Supabase Storage | Opsional untuk logo/asset event; tidak diperlukan untuk data inti dan tidak menyimpan MCU |
| Vercel | Build/deploy web runtime, environment isolation, TLS; persistence bisnis tidak disimpan di filesystem proses |

<a id="b2"></a>

### B.2 · Stack dan architecture decisions (ADR)

| ADR | Pilihan | Alasan / trade-off |
|---|---|---|
| ADR-01 | Next.js App Router + TypeScript strict | Satu repo UI/backend; shared types; server/client boundary tegas. Hindari dua backend terpisah. |
| ADR-02 | Tailwind CSS + shadcn/ui | Komponen yang bisa diadaptasi ke design system UNITERA; tidak menyalin SPORTUNITY. |
| ADR-03 | PostgreSQL dikelola Supabase | Relasi, constraints, SQL aggregates, atomic transactions untuk kuota, tiket, tim dan skor. |
| ADR-04 | Supabase Auth email/password + SSR cookie session | Tidak membangun password storage sendiri. Verifikasi email sebelum submit registrasi. |
| ADR-05 | Supabase JS SDK, SSR helper, typed RPC melalui server DAL | Tidak membuka generic CRUD table kepada browser. SQL migrations sebagai sumber schema; generated DB types setelah migration. |
| ADR-06 | Zod untuk validasi input, React Hook Form (opsional) | Validasi tipe/UX; authoritative rules tetap di DB; dependency tambahan hanya dengan alasan. |
| ADR-07 | Polling klasemen 15 detik pada tab aktif | Lebih sederhana dan cukup untuk 200 orang; live push/realtime P1 jika diperlukan. |
| ADR-08 | Vitest + Playwright + DB integration/pgTAP | Unit logika, browser journey, RLS/permission dan concurrency yang tidak terbukti oleh mock tests. |
| ADR-09 | Git/GitHub, npm lockfile, Vercel | Review diff, reproducible build, preview/staging terpisah dari production. |
| ADR-10 | QR opaque random token, server lookup | Tidak memasukkan PII ke QR; token disimpan akses ketat agar tiket sama dapat ditampilkan ulang. |
| ADR-11 | CSV dan XLSX server-generated; Recharts untuk grafik bila sesuai kebutuhan | Laporan ringan skala 200; cegah formula injection; grafik dari query agregat. |
| ADR-12 | Modul event-scoped, tanpa multi-tenant | Reusable event settings tanpa overhead tenant billing dan isolasi organisasi V1. |

Versi Next.js, React, Supabase SDK, Node.js LTS yang didukung hosting, package manager dan library QR/scanner/chart/XLSX dikunci sebelum instalasi setelah memeriksa kompatibilitas versi resmi. Jangan memasang paket hanya karena namanya tercantum dalam dokumen. Tidak ada klaim versi tertentu sudah terpasang.

<a id="b3"></a>

### B.3 · System boundaries & module map

| Modul | Melayani | Depends on |
|---|---|---|
| identity | Login, onboarding, membership/authorization, invite | Supabase Auth, profiles, role store |
| events | Settings, event state, registration period, public content | identity (admin) |
| registrations | Submit, review, approval, cancellation, FIFO waitlist | events, identity |
| tickets | Issue/revoke, owner display, scanner token resolution | registrations |
| attendance | Check-in, cutoff, absent, correction | events, tickets, identity |
| teams | Candidate pool, balanced generator, draft/review/publish/lock | registrations, events |
| missions | Mission, criteria, outcome lifecycle | events |
| scheduling | Sessions, team assignments, judge assignment, conflict validation | teams, missions, identity |
| scoring | Draft, finalize, reopen, DNS/DQ, revisions | scheduling, attendance, missions |
| leaderboard | Provisional aggregate, final snapshot and publication | scoring |
| reports | Filtered exports/aggregates; no write into domain source | registrations, attendance, teams, scoring |
| announcements | Draft/publish event-specific messages | events |
| audit | Append-only operation history, safe metadata | invoked in critical transactions |
| shared platform | DB client, error map, validation, safe logger, rate limiting | no product business rules |

Dependency rule: module yang memerlukan domain lain memanggil interface/service domain itu, bukan mengubah tabelnya melalui arbitrary CRUD. Cross-domain atomic workflows (approve+issue ticket, cancel+revoke, publish results) memiliki dedicated RPC boundary. Tidak ada circular module import.

<a id="b4"></a>

### B.4 · User journey, status dan state guards

```mermaid
flowchart TD
  U[Sign up email/password] --> E[Confirm email]
  E --> R[Complete individual registration]
  R --> P[Pending]
  P -->|Eligible and slot| A[Approved + QR ticket]
  P -->|Eligible but full| W[Waitlisted]
  P -->|Not eligible| X[Rejected]
  W -->|FIFO promotion| A
  A --> T[Team published]
  T --> SCH[Schedule published]
  SCH --> C[Check-in]
  C --> M[Four physical missions]
  M --> SC[Judge finalizes score]
  SC --> LB[Provisional leaderboard]
  LB --> F[Final snapshot published]
```

**Onboarding adjustment:** akun email/password dan verifikasi dilakukan lebih dahulu; form multi-step disubmit setelah akun terverifikasi. Ini sengaja memisahkan identitas dari registrasi dan memungkinkan resume bila email belum dikonfirmasi. Akun tanpa pendaftaran bukan peserta approved.

#### Independent states

| State owner | Allowed states | Guard penting |
|---|---|---|
| Event | DRAFT, PUBLISHED, ONGOING, COMPLETED, ARCHIVED, CANCELLED | Hanya satu event PUBLISHED/ONGOING; ongoing setelah jadwal dan tim siap; archived/cancelled readonly operasional |
| Registration window | NOT_OPEN, OPEN, CLOSED (derived dari periode + explicit override) | Server clock; submit hanya event published, open, verified |
| Account | UNVERIFIED, ACTIVE, DISABLED | Verifikasi Auth; active profile check setiap akses protected |
| Application | PENDING, APPROVED, WAITLISTED, REJECTED, CANCELLED | Approval/promotion sebelum review cutoff dan team lock, no over-capacity |
| Ticket | ACTIVE, REVOKED; tidak ada row berarti NOT_ISSUED | Satu credential aktif per registrasi approved; revoke ketika cancelled |
| Attendance | NOT_CHECKED_IN/checked-in/absent (derive dari record + cutoff) | Check-in window, approved, valid ticket; absent setelah cutoff |
| Team plan | NOT_CREATED, DRAFT, PUBLISHED, LOCKED | All approved eligible assigned exactly once; min/max; admin override hanya prosedural |
| Schedule | DRAFT, PUBLISHED | Coverage, capacity, overlap dan judge assignment validated; draft disembunyikan |
| Outcome | SCHEDULED, IN_PROGRESS, AWAITING_SCORE, COMPLETED, DNS, DQ | Juri assigned; DNS/DQ admin dengan alasan; misi terminal tidak berubah sembarangan |
| Score | DRAFT, FINALIZED, REOPENED (editable) | Semua criteria valid, version match; official revision preserved |
| Result | PROVISIONAL, FINAL, REVISION_PENDING | Final only if every expected outcome terminal; changes explicit with audit/snapshot |

Rule waktu: timestamps disimpan timestamptz, compare di DB terhadap clock server/database; tampilan dalam timezone event (default Asia/Jakarta). Window registrasi disimpan start/end dan flag manual close. Semua jadwal demo bisa diubah melalui admin sesuai guard. Browser clock tidak menjadi authority.

Event ONGOING membutuhkan team plan LOCKED dan schedule PUBLISHED. Check-in boleh mulai sebelum ONGOING selama event PUBLISHED dan check-in window resmi sudah dibuka. Minimum hadir 4 orang ditentukan sebelum misi pertama. Final eligibility memerlukan empat skor sah dan tidak ada DNS/DQ.

<a id="b5"></a>

### B.5 · Database design

#### B.5.1 ERD logis

```mermaid
erDiagram
  AUTH_USER ||--o| PROFILES : has
  PROFILES ||--o{ EVENT_ROLES : assigned
  EVENTS ||--o{ EVENT_ROLES : scopes
  EVENTS ||--|| EVENT_SETTINGS : configures
  EVENTS ||--o{ DEPARTMENTS : defines
  PROFILES ||--o{ REGISTRATIONS : submits
  EVENTS ||--o{ REGISTRATIONS : receives
  DEPARTMENTS ||--o{ REGISTRATIONS : classifies
  REGISTRATIONS ||--o| TICKETS : receives
  TICKETS ||--|| TICKET_SECRETS : protects
  REGISTRATIONS ||--o| CHECK_INS : records
  EVENTS ||--o{ TEAMS : contains
  TEAMS ||--o{ TEAM_MEMBERS : contains
  REGISTRATIONS ||--o| TEAM_MEMBERS : joins
  EVENTS ||--o{ MISSIONS : defines
  MISSIONS ||--o{ SCORING_CRITERIA : rubric
  MISSIONS ||--o{ MISSION_SESSIONS : occurs
  TEAMS ||--o{ TEAM_SCHEDULES : attends
  MISSION_SESSIONS ||--o{ TEAM_SCHEDULES : hosts
  TEAM_SCHEDULES ||--o| JUDGE_ASSIGNMENTS : assessed_by
  PROFILES ||--o{ JUDGE_ASSIGNMENTS : assigned
  TEAM_SCHEDULES ||--|| MISSION_OUTCOMES : tracks
  MISSION_OUTCOMES ||--o| SCORES : scores
  SCORES ||--o{ SCORE_DETAILS : comprises
  SCORING_CRITERIA ||--o{ SCORE_DETAILS : evaluated
  SCORES ||--o{ SCORE_REVISIONS : revisions
  EVENTS ||--o{ RESULT_PUBLICATIONS : broadcasts
  RESULT_PUBLICATIONS ||--o{ RESULT_ROWS : snapshots
  EVENTS ||--o{ ANNOUNCEMENTS : contains
  EVENTS ||--o{ AUDIT_LOGS : audits
```

ERD hanya model logis. Pada implementasi, nama tabel/fields dapat disesuaikan dengan conventions, namun IDs, scope, integrity constraints, dan behavior tidak boleh diubah tanpa review. Satu schema private menyimpan seluruh tabel bisnis; tidak expose base tables ke browser. Schema API hanya berisi approved RPC wrappers/projections.

#### B.5.2 Data dictionary (kolom utama)

Notasi: PK=primary key; FK=foreign key; UQ=unique; NN=NOT NULL. ID utama UUID database-generated, kecuali profile/user merujuk Auth UUID. Tabel mutable memiliki created_at, updated_at dan version integer untuk optimistic concurrency bila perlu. Semua child entity event-scoped menyimpan event_id dan composite FK yang ikut memverifikasi event. Enum/status dapat menggunakan text + CHECK atau enum PostgreSQL; pilih konvensi pada migration pertama.

| Table | Fields inti & types | Constraint / aturan |
|---|---|---|
| profiles | id uuid PK FK auth.users, display_name text, status text, created_at timestamptz | Tidak ada auth password; status ACTIVE/DISABLED; profil bootstrap hanya untuk akun verified |
| global_roles | user_id uuid FK profiles, role text | PK(user_id, role); hanya SUPER_ADMIN; bootstrap terkontrol |
| events | id uuid PK, slug text UQ, name text, description text, venue text, timezone text, start_at/end_at timestamptz, lifecycle text, created_by uuid | CHECK end > start; partial unique satu event PUBLISHED/ONGOING (index konstanta yang dipredikat) |
| event_settings | event_id uuid PK, max_participants int, team_min int, team_max int, register_open_at/close_at timestamptz, register_force_closed bool, approval_cutoff_at, team_lock_at, checkin_open_at/close_at timestamptz, team_plan_state, schedule_state, result_state, terms_version text, pool_version int, schedule_version int | positive capacity, min ≤ max; waktu konsisten, approval sebelum lock, check-in close sebelum first mission; rubrik/capacity tidak berubah melanggar approved/current team |
| event_roles | event_id uuid, user_id uuid, role text, status text | PK(event_id,user_id,role); EVENT_ADMIN, REGISTRATION_STAFF, MISSION_JUDGE; Participant ditentukan dari account/registrations, bukan role client |
| staff_invitations | id uuid PK, event_id, email_normalized text, requested_role, status, expires_at, invited_by, auth_user_id nullable, last_error_code | invite/reconcile state; role aktif hanya untuk user terverifikasi yang cocok; no auth secrets |
| departments | id uuid PK, event_id, name text, code text, active bool | UQ(event_id,code); normalized, inactive tidak bisa dipakai pendaftar baru |
| registrations | id uuid PK, event_id, user_id FK profiles, registration_no text, full_name text, employee_id text, employee_id_norm text, department_id, work_area text nullable, phone text, verified_email_snapshot text, team_preference text nullable, terms_version text, consent_at timestamptz, status text, submitted_at, waitlisted_at, reviewed_at, reviewed_by, reason text, version int | UQ(event_id,user_id), UQ(event_id,employee_id_norm), UQ(event_id,registration_no); email dari Auth verified, nomor pekerja string agar leading zero tidak hilang; department FK within event |
| tickets | id uuid PK, event_id, registration_id uuid, ticket_no text, status text, issued_at, revoked_at, revoked_reason, version int | UQ(event_id,registration_id); UQ(event_id,ticket_no); status ACTIVE hanya jika approved |
| ticket_secrets | ticket_id uuid PK FK tickets, event_id, qr_token uuid UQ | UUID v4 random, private credential; hanya owner ticket read dan scanner lookup role authorized via function; bukan field export atau log |
| check_ins | id uuid PK, event_id, registration_id uuid UQ dalam event, ticket_id uuid, status text, checked_in_at, checked_in_by, method text, corrected_at nullable, correction_reason nullable, version int | UQ(event_id,registration_id); method QR/MANUAL; catatan koreksi tidak hilang (audit); status PRESENT/VOID |
| teams | id uuid PK, event_id, name text, team_no text, color text nullable, captain_registration_id nullable, version int | UQ(event_id,team_no), case-normalized name UQ per event; captain must be current member, constraints/service checks |
| team_members | event_id, team_id, registration_id, assigned_at | PK(team_id,registration_id); UQ(event_id,registration_id); composite FKs; removed membership dicatat di audit |
| team_generation_runs | id uuid PK, event_id, seed text, method text, team_min int, team_max int, pool_version int, result_summary jsonb, created_by, created_at | summary only; per-run stats and deterministic seed; roster changes audited |
| missions | id uuid PK, event_id, code text, name text, zone_code text, duration_minutes int, max_score int, rules text, sort_order int, rubric_locked_at nullable | UQ(event_id,code); default 4 missions; max_score 100; valid zone |
| scoring_criteria | id uuid PK, event_id, mission_id, code text, name text, max_points int, sort_order int, rubric_text text | UQ(mission_id,code); nonnegative integer; sum criteria max equals mission max (validated transactionally) |
| mission_sessions | id uuid PK, event_id, mission_id, zone_code text, batch_no int, round_no int, starts_at/ends_at timestamptz, capacity_teams int, version int | times non-overlap for same physical zone, CHECK end > start & capacity > 0 |
| team_schedules | id uuid PK, event_id, team_id, mission_id, session_id, version int | UQ(event_id,team_id,mission_id); composite FK(mission_id,session_id,event_id) ensures correct session mission; session capacity and team interval checked |
| judge_assignments | team_schedule_id uuid PK, event_id, judge_user_id, assigned_by | only active MISSION_JUDGE; one primary judge/team-mission; no overlapping assignment for same judge by default |
| mission_outcomes | id uuid PK, event_id, team_schedule_id UQ, status text, started_at, ended_at, reason nullable, version int | valid transition; DNS/DQ reason required; start requires valid published schedule and eligible team |
| scores | id uuid PK, event_id, outcome_id UQ, status text, total_points int nullable, judge_user_id, finalized_at, current_revision_no int, version int | 0..mission max, final requires complete criteria; total computed by DB not supplied by client |
| score_details | event_id, score_id, criterion_id, points int | PK(score_id,criterion_id); criteria belong to the same mission; 0 ≤ points ≤ criterion max checked under lock |
| score_revisions | id uuid PK, event_id, score_id, revision_no int, action text, old_values/new_values jsonb (sanitized criteria & totals), actor_id, reason, created_at | UQ(score_id,revision_no), append-only; no QR/PII |
| result_publications | id uuid PK, event_id, version_no int, status text, published_by, published_at, invalidated_at nullable | UQ(event_id,version_no); max one CURRENT FINAL snapshot, previous versions superseded |
| result_rows | publication_id, event_id, team_id, team_name_at_publication text, total_points nullable, mind_maze_points nullable, missions_completed int, rank int nullable, eligibility text, summary jsonb sanitized | PK(publication_id,team_id); rank null for unranked; immutable snapshot |
| announcements | id uuid PK, event_id, title text, body text, audience text, status, published_at, author_id | safe text rendering; audience all participants/public as configured |
| audit_logs | id uuid PK, event_id nullable for global, actor_id, action, object_type, object_id, before_summary/after_summary jsonb redacted, reason nullable, request_id uuid, created_at | append-only; privileged read; no full contacts, passwords, raw QR, session token |
| idempotency_keys | event_id, actor_id, operation text, key uuid, request_hash text, outcome_code, resource_ref uuid nullable, created_at, expires_at | UQ(event_id,actor_id,operation,key); store minimal replay metadata only; never store QR or full response |
| rate_limit_buckets | scope text, subject_hash text, window_start timestamptz, count int | composite PK; atomic increments / expiry; do not log secrets; production threshold configure |

Candidate team eligibility at build time = registration APPROVED and active account. If an approved account is disabled, admin must resolve status (cancel/restore) before team publish; never silently omit an approved person. User-facing counts distinguish approved, assigned, checked-in, eligible and completed.

The actual team minimum/maximum is in event_settings. RUBRIC locks after competition starts; all active teams must have one schedule per configured mission before publish. Team membership and score history are not hard-deleted after event begins. FKs default RESTRICT for historic records; cascade allowed only explicitly approved draft cleanup. PII deletion/anonymization is controlled retention workflow, not a blanket cascade.

#### B.5.3 Key indexes & integrity

- Index every high-use FK and lookup: registrations(event_id,status,submitted_at), registrations(event_id,status,waitlisted_at,id), teams(event_id,team_no), team_members(team_id), mission_sessions(event_id,zone_code,starts_at), team_schedules(event_id,team_id,mission_id), judge_assignments(judge_user_id), outcomes(event_id,status), audit_logs(event_id,created_at desc).
- All same-event composite FK targets must have matching UNIQUE(event_id,id) or equivalent; e.g. an event-A registration cannot reference event-B team.
- Unique constraints for duplicate registrations, tickets, memberships, check-ins, team-mission schedule and score. Do not rely on frontend uniqueness.
- For cross-row limits (capacity, sum criteria, team size, interval conflicts) do not use naive CHECK over other rows. Functions validate within shared lock/transaction; direct writes revoked; tests prove concurrency.
- Event slug and department code normalized. Employee ID trims/normalizes case according to company policy, preserving zeros; database-generated normalized value or trigger prevents bypass. Names are display strings, not identity keys.
- Registration/ticket display IDs are random/sequence-generated unique per event and not the QR credential.
- Create migration constraints before seeding; use synthetic seed data only.

<a id="b6"></a>

### B.6 · Trust boundary and authorization

#### B.6.1 Request path

```mermaid
sequenceDiagram
    actor Browser
    participant Route as Next.js Route Handler
    participant DAL as Server-only DAL
    participant Auth as Supabase Auth
    participant API as Exposed api RPC wrapper
    participant DB as Private SQL implementation
    Browser->>Route: Request + session cookie + input
    Route->>Route: Input schema and origin checks
    Route->>DAL: Call use case
    DAL->>Auth: Verify identity, fresh user where necessary
    DAL->>API: User-scoped JWT, validated data
    API->>DB: Call narrowly granted private function
    DB->>DB: auth.uid, active profile, role, event and state
    DB->>DB: Lock, validate, update and audit atomically
    DB-->>DAL: Minimal result or domain error
    DAL-->>Route: Response DTO
    Route-->>Browser: Safe data, no secrets or SQL errors
```

Server-render read paths use the same DAL and RPC permission checks, not fetch-to-self over HTTP. Client components call same-origin JSON routes for mutations and dynamic queries. Auth flows use approved Supabase Auth SDK; browser receives only publishable key, never secret/service_role key or DB connection credentials.

#### B.6.2 Database exposed surface — explicit design

1. Private schema (e.g. unitera_private) holds business tables and sensitive helper functions. It is not in Data API exposed schemas. Revoke table and sequence privileges from PUBLIC, anon, authenticated, plus default privileges; enable RLS and appropriate policies as defense in depth on business tables.
2. Expose narrow schema api with explicit function allowlist (no generic CRUD, no raw tables). Review project API exposed schemas and remove unused surfaces where compatible; revoke default grants including unused public objects. Anonymous access only to sanitized published event/leaderboard/public announcements operations.
3. Public-facing api functions are SECURITY INVOKER wrappers; they call narrowly granted private functions where elevated execution is necessary for atomic multi-table operation. Keep SECURITY DEFINER bodies outside exposed schemas. Grant USAGE/EXECUTE only needed schema/functions; revoke PUBLIC execute on every function; define default privileges for function creator.
4. Private definer functions use fixed minimal search_path (prefer empty with fully qualified references) and a constrained non-login execution owner with explicit table privileges/RLS policy design; do not grant BYPASSRLS, superuser, or unrestricted dynamic SQL. Precisely verify hosting support, ownership, and grants before schema/permission implementation; test the actual role path. Elevated functions always check auth.uid() and event-scoped role/ownership inside the function before touching data. If execution owner can bypass a table policy by ownership, explicit checks remain mandatory; prefer non-table-owner and FORCE RLS where compatible.
5. Authorized callers can directly invoke allowed RPC via Supabase API even if they bypass the Next.js route. Therefore every invariant, validation and permission of security consequence must be enforced inside RPC/DB. Next.js validation improves UX and maps errors; it is not the only security gate.
6. Read operations return explicit typed projections: owner registration, own QR, published own-team safe names/departments, staff limited lookup info, judge assigned team/session, public totals/team names. No SELECT * returns all data by default. No token appears in staff search/exports, raw audit or leaderboard. Internal roles sourced from database, not user-editable metadata or solely from stale JWT custom roles.
7. Participant is identified by verified account and registration ownership; privileged event roles active through event_roles; SUPER_ADMIN via global_roles. DB checks active account status on every protected call. Role changes take effect without waiting for JWT claims refresh. Request-provided actor_id/role is ignored.
8. Use publishable key and session-scoped access token for normal reads/writes. A server-only privileged Auth client may invite/disable accounts or initial bootstrap; never use service_role for ordinary domain operations or broad user-data reads. Protect the invite endpoint before invoking Auth admin actions. Store no admin password in seed/repository.
9. Verify claims on protected routes (per installed Supabase SSR SDK); use fresh Auth getUser where verification, email change, staff activation or account freshness matters. Do not trust getSession.user alone. Cookie session and refresh per official SSR pattern, auth callback allowlisted. Mark private pages/responses no-store, prevent shared CDN/session caching.
10. Validate Origin on unsafe browser methods; use same-origin requests and cookie configuration suited to auth flow, CSRF safeguards, strong input validation, safe output escaping, and rate limits. No state mutation via GET. Critical auth/rate checks enforced at durable layer too; an in-memory rate limiter alone is not reliable across serverless instances.

#### B.6.3 Permission map

| Capability | Rights |
|---|---|
| Public content | anon/authenticated only published, allowlisted DTO |
| Own profile/application/ticket | verified active owner; ticket ACTIVE + APPROVED |
| Submit registration | verified active account, no duplicate, event published/open |
| Approve/reject/waitlist/cancel other participant | EVENT_ADMIN / SUPER_ADMIN; event scope and cutoff |
| Generate/review/publish/lock team | EVENT_ADMIN / SUPER_ADMIN; state guards |
| Manage mission, session, judge assignment | EVENT_ADMIN / SUPER_ADMIN; constraints |
| Resolve ticket / check-in | REGISTRATION_STAFF, EVENT_ADMIN, SUPER_ADMIN; active assignment, event and window |
| Score draft/final / progression | assigned MISSION_JUDGE; event, session, team and outcome guards; admin oversees, reopen/reassign with reason |
| DNS/DQ, score reopen, publish results | EVENT_ADMIN / SUPER_ADMIN; reason and audit |
| Export data, audit | EVENT_ADMIN event scope, SUPER_ADMIN; permissions for requested fields |
| Invite staff/judge, event role management | EVENT_ADMIN event scope (staff/judge only), SUPER_ADMIN |
| Grant/revoke EVENT_ADMIN or SUPER_ADMIN | SUPER_ADMIN only; audited; no self-elevation |
| Archive | admin with permission once completed; readonly afterward |

The first SUPER_ADMIN is created in an explicit one-time controlled bootstrap with real verified auth identity; no public signup path can set global roles. Event Admin may invite staff/judges only. Auth invite external call cannot join SQL transaction: create invitation PENDING request with key, call approved Auth admin method, reconcile result, activate after verified login with matching trusted Auth email, log actions. Failed request can retry safely; no privilege until activation. Disable role/profile at database immediately; if applicable revoke auth sessions through managed auth operation.

<a id="b7"></a>

### B.7 · Atomic business workflows and invariants

#### B.7.1 Transaction model

For V1 small-event scale, use a short per-event lock (SELECT event row FOR UPDATE) for state-changing workflows that share capacity/state: approvals, promotion, cancel, team publish/lock, schedule publish/edit, check-in, score finalize/reopen, result publish. This conservative strategy favors correctness over maximum write throughput. Acquire locks in consistent order: event → registration/ticket → team/schedule → outcome/score. Validate under lock, mutate and audit inside one transaction. Avoid network/SMTP/file generation within DB locks. Benchmark before production; if lock contention fails performance target, refine lock granularity and test again.

Use unique constraints for independent races and optimistic version fields for stale edits. Critical mutation accepts an Idempotency-Key UUID (or equivalent validated field) and expected_version when editing. Same actor/event/operation/key and same normalized payload replays minimal result; changed payload conflicts. DB uniqueness/invariants still hold even if callers supply new keys. Keep idempotency retention configurable, prune after operational window. Unknown commit outcome on network error → retry with same key/read current state, never blindly repeat write.

#### B.7.2 Registration and approval transaction

```mermaid
sequenceDiagram
  actor P as Participant
  participant Auth
  participant API
  participant DB
  actor A as Admin
  P->>Auth: Sign up and verify email
  P->>API: Submit full form after verified
  API->>DB: register(event, normalized fields, idempotency_key)
  DB->>DB: Verify identity, open period, unique employee/user
  DB-->>P: Registration no + PENDING
  A->>API: Review and approve
  API->>DB: review_registration(id, action, version)
  DB->>DB: Lock event and registration, recheck eligible and count
  alt Available capacity
    DB->>DB: APPROVED + issue active QR ticket + audit
  else Full
    DB->>DB: WAITLISTED + timestamp + audit
  end
  DB-->>A: Authoritative status
```

- Sign up uses Supabase Auth; profile can be created idempotently upon verified onboarding. User with account/no registration sees continue register. Browser supplies no trusted email_verified or role flag.
- Submit reads verified email/Auth identity (fresh auth record server-side plus DB identity verification/policy) and stores snapshot appropriate for event. Validate event terms version and department. Do not accept identity or verified email purely from body; DB must check authoritative auth identity/verified state (e.g. narrowly authorized access to trusted auth metadata through designated function; implementation validated before registration implementation).
- Submitted status PENDING. A rejected or cancelled registration stays recorded, uniqueness preserved; reapplication outside baseline requires explicit admin correction/reopen policy, not duplicate row.
- Review action checks event cutoff, account eligibility and version; admin confirms company roster match via SOP. Under event lock, count APPROVED. If count < max then approve and issue one ticket in same transaction; otherwise WAITLISTED. If already approved, idempotent response/status rather than count increment.
- Approval capacity cannot be lowered below approved count. Waitlist FIFO by waitlisted_at plus id; eligible candidates (active, verified) only; skip ineligible with audit reason. Manual promotion before lock/cutoff, atomically rechecks capacity. Cancel revokes ticket; after published team marks need for review and prevents lock until valid. Cancel after lock/ongoing is exception by admin, audited and not silently deleting team/score history.

#### B.7.3 Smart Team Generator

**Inputs:** event_id, max_size=5, min_size=4, method BALANCED or RANDOM, seed, eligible pool + pool_version. Optional preference is advisory; cross-department diversity priority. Do not infer protected attributes or use job rank for scoring.

**Pure preview algorithm (TypeScript, unit-tested):**
1. Read eligible snapshot and pool_version; flag active-account conflicts.
2. N = eligible count; K = ceil(N / max_size); if N=0, no publish. Compute target sizes: floor(N/K) + one for first N mod K teams. If min(target_size) < min_size flag infeasible, no publish.
3. Group participants by department and deterministically shuffle within group using seeded PRNG (seed not security token); process larger departments first, tie stable by code.
4. For each participant, among teams under target capacity choose one with smallest same-department count, then least-filled proportion/count, then seeded deterministic tie order. RANDOM mode uses seeded shuffled list distributed to target sizes.
5. Return draft assignments, department histogram, fill counts, warnings; captain may be suggested but admin confirms.

**Persist & publish:** Preview is non-authoritative; apply RPC locks event, revalidates pool_version, exact eligible set, one per member, valid team capacities, and captain membership. If stale, return POOL_CHANGED. Regenerate only draft and confirmed; preserve run summary. Admin manual move/swap validates capacity and uniqueness atomically; member pool change invalidates draft. Publish all teams atomically only after exact coverage, min/max, captain and eligibility valid; only published/locked teams visible. Lock after schedule published/check-in setup, before mission starts; no regeneration of published plan. Exceptional published edits require reason, update pool/version, revalidate schedules and readiness; after lock no normal edits. Team names use generated neutral name list/number, admin editable.

**Complexity:** at N=200, K≤40–50 typical, greedy O(N log N + N×K) is feasible as candidate; not claimed optimal diversity. Verify determinism and performance. 197 participants → K=40 targets 37×5 + 3×4. For 6/7 eligible and min4 max5, publish blocked because no balanced feasible K; do not quietly drop participants.

#### B.7.4 Ticket and check-in

QR payload: opaque random UUID v4 (not sequential ticket_no, not URL, not registration ID, not personal data). Token stored separately in private ticket_secrets table with unique index, accessible only through scoped functions. Keeping random token recoverable is a deliberate V1 trade-off so same ticket can display after relogin; do not expose via table/read-all. Option later upgrade to encrypted token storage or signed rotating QR after threat-model review. No raw token in logs, URL, exports, analytics or audit. Scanner lookup sends POST body; disable body capture on this path.

```mermaid
sequenceDiagram
  actor P as Participant
  actor S as Staff
  participant API
  participant DB
  P->>API: GET my ticket
  API->>DB: Owner-only active ticket lookup
  DB-->>P: Ticket metadata + QR credential
  P-->>S: Shows QR
  S->>API: POST scan/resolve(token)
  API->>DB: Verify staff/event, ticket active, registration approved
  DB-->>S: Minimum identity + previous attendance
  S->>API: POST confirm-check-in(registration ref)
  API->>DB: Recheck auth and status inside transaction
  alt First attendance
    DB->>DB: Insert record, audit
    DB-->>S: CHECKED_IN
  else Already present
    DB-->>S: ALREADY_CHECKED_IN + original timestamp
  end
```

At confirmation use resolved ticket/registration reference scoped to event; staff permission includes manual check-in, thus server requires same eligibility/window and identity confirmation for both paths. Check-in unique record per event/registration; existing PRESENT returns original status without second insert. VOID from privileged correction remains historically traceable; recheck-in only during window under same record and audit. Invalid/revoked tokens fail without PII leak; QR is not proof of identity, staff follows employer-approved identity check. Rate-limit repeated resolution attempts per active staff actor using durable bucket. Manual lookup returns limited matched identity, uses exact ticket/registration no; no mass list. If network down, SOP uses controlled manual list offline then authorized reconciliation after connection restores; no V1 offline auto-sync.

#### B.7.5 Scheduling

- Mission has zone, 20-minute baseline, 100-point criteria. Sessions are actual reservations of one physical zone; capacity_teams number of teams parallel within same session. Do not create overlapping sessions for same zone. Session belongs to mission/zone and event.
- One team_schedule per team × mission; validate intervals [start,end) within event, team no overlap with transition buffer (configured, default 5 minutes in template); count team schedules per session ≤ capacity.
- One primary judge per team × mission to eliminate conflicting final submission. Judge cannot assess two simultaneous sessions by default. 5 teams parallel in each of 4 arenas implies 20 simultaneous judge slots with this conservative assignment model; if staffing smaller, reduce concurrency, add batches, or formalize a different adjudication model before changing rules.
- Admin generates rotation template in preview, then validates persisted sessions and assignments server-side. Batch 1 has 20 teams; split four groups of five. Rotate groups through A/B/C/D. Batch 2 repeats after separation; real duration/room capacity confirmed by organizer. No schedule conflicts: same team time & judge time comparisons inside event lock.
- Publish validates all teams coverage across four missions, capacity, judge role availability and conflict-free time. Revision before start requires version check + revalidation; display latest authoritative schedule, in-app notice. Once score exists, do not delete schedule or move score; reschedule only unstarted work by privileged workflow with audit.

#### B.7.6 Scoring engine

- Mission start requires event ONGOING, published schedule, authorized assigned judge, current team eligibility (minimum 4 checked-in at cutoff) and unstarted outcome. Admin can mark DNS/DQ with reason where permitted; no fabricated score.
- Draft input: integer criterion points. DB resolves criterion list for mission, rejects duplicate/unknown/out-of-range values. Draft may be partial; FINALIZE requires every configured criterion exactly once and total ≤ mission max. Brain Blitz baseline criterion is correct_count × 5, 0..20; backend computes points, not client-supplied total. Other criteria integer 0..max rubric; rubric versions locked for event.
- Finalize writes total, details, outcome COMPLETED, score revision + audit atomic. Exactly one current score per outcome/team-mission. Re-submit same final operation replay-safe. Stale version or finalized edit → conflict.
- Reopen by authorized Event Admin with reason; record prior snapshot append-only, set REOPENED and outcome AWAITING_SCORE. Score is excluded from current official aggregate until re-finalized. Judge may re-submit when assigned. Reopen after final result requires explicit invalidate final publication, result transitions REVISION_PENDING; old snapshot retained for audit; public page indicates previous results under review, then new snapshot published.
- If DNS/DQ invoked on a previously scored mission, only through reopen/invalidate workflow with audit; prior revision preserved but not counted. DNS/DQ is distinct from numeric zero. Team with any DNS/DQ or missing score is UNRANKED final.

#### B.7.7 Leaderboard computation

Source: FINALIZED scores whose outcomes COMPLETED, plus published teams. No writeable leaderboard total from client. Provisional response returns team name, total of official scores so far, completed_missions, expected_missions, eligibility marker; incomplete teams explicitly labeled. Sort provisional total then Mind Maze if available; no final award until all statuses terminal.

Final readiness: every expected team × mission outcome terminal (COMPLETED+final score, DNS or DQ); verified set of eligible teams. Eligible rank ordering = total_points DESC, Mind Maze DESC. PostgreSQL RANK semantics produce 1,1,3 for ties. Team ID/name may be secondary display order only, not tie-break. Use rank null for unranked rows. Snapshot includes rule version, rank, aggregate, mission count, display team name. Publish in single transaction after validations; archive event only after final snapshot unless cancelled. Public query serves current final snapshot when FINAL; provisional view labeled as such only when publication/visibility is explicitly enabled (O-11), otherwise an unavailable/review state. During REVISION_PENDING, do not present previous snapshot as current final. Polling default 15 seconds with backoff on error and refresh button; suspend if hidden tab. Event admins refresh on mutations for near-immediate feedback.

#### B.7.8 Export and audit

Reports generated on server from scoped read RPC with field allowlist and bounded pagination or filtered full event export. Default CSV and XLSX for event size 200. Formula-like cell text (including prefixes =, +, -, @ and control characters) handled safely; phone/employee IDs preserved as text. No raw QR, credentials, auth tokens or password. Limit private exports to authorized roles, safe response content type, no public file URLs. Record export metadata (actor, report, filter summary, row count), not whole data. Sensitive data stored only as long as organizer-approved retention policy.

Audit appended inside critical transactions; errors rejected without domain mutation can emit safe structured operational log separately. Audit table not editable by ordinary RPC, read only approved admin event scope. This is application audit trail, not proof of tamper resistance against database administrators; backup and privileged access controls required.

<a id="b8"></a>

### B.8 · Application route plan

```text
/                              Public landing
/event/[slug]                  Event detail
/event/[slug]/missions         Misi dan aturan
/event/[slug]/schedule         Jadwal umum
/event/[slug]/leaderboard      Published team standings
/register                      Account signup, verify, continue form
/login
/auth/callback
/reset-password
/participant                   Role-scoped portal
/participant/registration
/participant/profile
/participant/ticket
/participant/team
/participant/schedule
/participant/missions
/participant/leaderboard
/participant/announcements
/admin                         Overview
/admin/participants
/admin/registrations
/admin/teams
/admin/missions
/admin/schedules
/admin/check-in
/admin/scoring
/admin/leaderboard
/admin/reports
/admin/announcements
/admin/event-settings
/admin/staff
/admin/audit
/staff/check-in
/staff/history
/judge                         Assigned sessions
/judge/sessions/[id]
/judge/scores/[id]
/judge/history
/display/[slug]                P1 only
```

Authentication redirects users to permitted home; accounts with multiple event roles choose permitted area; unauthorized 403 (or safe redirect for page), never trust role URL. Event context obtained by route slug or selected permitted event, validated in DAL/RPC. Public visitor cannot view private participant details via event URL.

<a id="b9"></a>

### B.9 · API contract (REST-style BFF)

Base: /api/v1. Route implementations use Next.js Route Handlers. Every protected route derives actor from verified session. IDs UUID (display references text where specified). Responses JSON except QR image/export. All mutable resources use explicit actions, not generic arbitrary update status. Server-rendered pages use same function contracts in DAL; no duplication.

Standard envelope:
```json
{"ok":true,"data":{"id":"<uuid>","status":"PENDING"},"meta":{"requestId":"<uuid>"}}
```
```json
{"ok":false,"error":{"code":"SCHEDULE_CONFLICT","message":"Jadwal tim bertabrakan.","fields":{}},"meta":{"requestId":"<uuid>"}}
```

HTTP 200/201 success, 400 malformed, 401 unauthenticated, 403 forbidden, 404 scoped non-existent resource, 409 state/version/conflict/duplicate, 422 valid-format rule invalid, 429 throttled, 500 safe generic failure. Waitlist is successful business outcome (not error). Duplicate scan returns 200 ALREADY_CHECKED_IN. Pagination cursor or offset/limit (limit max 100) with deterministic sort; typed filters/order whitelist. No PII in query params for secret resolution. Http status maps known DB error code, SQL internals never returned.

#### B.9.1 Route catalogue

| Method & path (relative to /api/v1) | Actor | Body/query & response |
|---|---|---|
| `GET /events/{slug}` | Public | published event DTO |
| `GET /events/{slug}/leaderboard` | Public | safe aggregates, status, publishedAt/updatedAt |
| `GET /events/{slug}/schedule` | Public | published general schedule, no contact data |
| `GET /events/{slug}/announcements` | Public | only public published |
| `GET /me` | Verified/active account | own profile and permitted role areas |
| `POST /registrations` | Participant | eventId, name, employeeId, departmentId, phone, workArea?, preference?, termsVersion, consent; PENDING |
| `GET /me/registration?eventId` | Participant | status + reason safe, registrationNo |
| `PATCH /me/profile` | Owner | allowlisted contact/profile changes, version |
| `POST /me/registration/cancel` | Owner | eventId, reason, version; before cap/cutoff policy |
| `GET /me/ticket?eventId` | Owner approved | minimal ticket metadata + QR credential or rendered QR; no-store |
| `GET /me/team?eventId` | Owner | published team safe member names/departments |
| `GET /me/schedule?eventId` | Owner | published own-team sessions |
| `GET /me/missions?eventId` | Owner | progress + permitted scores |
| `GET /me/announcements?eventId` | Owner | published audience |
| `GET /events/{id}/admin/overview` | Admin | counts + progress reconciled |
| `GET /events/{id}/registrations` | Admin | q/department/status/cursor, DTO list |
| `GET /events/{eventId}/registrations/{registrationId}` | Admin | authorized detail |
| `POST /events/{id}/registrations/{rid}/review` | Admin | action APPROVE/REJECT, eligibilityConfirmed, reason?, version; approved/waitlisted/rejected |
| `POST /events/{id}/waitlist/promote` | Admin | candidateId, reason if exception, version; FIFO eligibility |
| `POST /events/{id}/registrations/{rid}/cancel` | Admin | reason, version, safely revoke ticket |
| `POST /events/{id}/teams/preview` | Admin | min/max/method/seed; draft proposal, poolVersion, warnings |
| `POST /events/{id}/teams/generate` | Admin | draft allocation/poolVersion/method/seed/confirmReplace; persist validated draft |
| `GET /events/{id}/teams` | Admin | draft/current team list, status and unassigned |
| `PATCH /events/{id}/teams/{tid}` | Admin | name/color/captain, version |
| `POST /events/{id}/teams/swap` | Admin | registration IDs, expected versions, reason if published |
| `POST /events/{id}/teams/move` | Admin | member, targetTeam, version, reason if published |
| `POST /events/{id}/teams/publish` | Admin | expected pool/plan version |
| `POST /events/{id}/teams/lock` | Admin | expected version, readiness |
| `GET/POST /events/{id}/missions` | Admin | list/create; rubric criteria |
| `PATCH /events/{id}/missions/{mid}` | Admin | allowlisted mission/rubric, version |
| `GET/POST /events/{id}/sessions` | Admin | list/create session |
| `PATCH /events/{id}/sessions/{sid}` | Admin | times/capacity, validated version |
| `POST /events/{id}/schedule/preview` | Admin | rotation input and proposed slots; validation |
| `POST /events/{id}/schedule/save` | Admin | proposed assignments, version; validate all references |
| `POST /events/{id}/schedule/publish` | Admin | expected schedule version, completeness |
| `POST /events/{id}/judge-assignments` | Admin | teamScheduleId, judgeId, version; conflict guard |
| `POST /events/{id}/check-in/resolve` | Staff/Admin | token in body, limited identity + attendance |
| `POST /events/{id}/check-in/lookup` | Staff/Admin | exact registrationNo/ticketNo in body |
| `POST /events/{id}/check-in/confirm` | Staff/Admin | resolved registrationId/ticketId, method, confirmed; status/time |
| `GET /events/{id}/check-in/history` | Staff/Admin | scoped check-in history, pagination |
| `POST /events/{id}/check-in/{cid}/correct` | Admin | status correction, reason, version |
| `GET /events/{id}/judge/sessions` | Assigned judge | only own assignment DTO |
| `POST /events/{id}/outcomes/{oid}/start` | Assigned judge | version |
| `POST /events/{id}/outcomes/{oid}/finish` | Assigned judge | version; awaiting score |
| `PUT /events/{id}/outcomes/{oid}/score-draft` | Assigned judge | criteria or quiz correctCount; expected version |
| `POST /events/{id}/outcomes/{oid}/score-finalize` | Assigned judge | expected version; official total |
| `POST /events/{id}/outcomes/{oid}/status-exception` | Admin | DNS/DQ, reason, version |
| `POST /events/{id}/scores/{sid}/reopen` | Admin | reason, version |
| `GET /events/{id}/admin/leaderboard` | Admin | provisional + validation readiness |
| `POST /events/{id}/results/publish` | Admin | expected result version |
| `POST /events/{id}/results/reopen` | Admin | expected version, reason |
| `GET /events/{id}/reports/{type}` | Admin | scoped metadata/preview only; no mutation |
| `POST /events/{id}/reports/{type}/export` | Admin | filtered CSV/XLSX (format in body, scope, response safe); export audit |
| `GET/POST /events/{id}/announcements-admin` | Admin | list/create draft |
| `POST /events/{id}/announcements-admin/{aid}/publish` | Admin | version |
| `POST /events` | Super Admin | create event draft |
| `PATCH /events/{id}/settings` | Admin | allowlisted config, version |
| `POST /events/{id}/transition` | Admin | lifecycle action, version, reason if exception |
| `POST /events/{id}/staff/invites` | Admin | verified invitation email, requested staff/judge role |
| `PATCH /events/{id}/staff/{uid}/roles` | Admin/Super Admin | allowed role/status, audit |
| `GET /events/{id}/audit` | Admin | filtered redacted audit DTO |

**Export implementation contract:** use POST /events/{id}/reports/{type}/export for file generation/audit, GET only report metadata/preview. This resolves read-only GET principle. Auth signup/login/verification/reset are official SDK flows, not duplicated generic password API.

#### B.9.2 Critical request examples

Approval (same Idempotency-Key on retry):
```json
{"action":"APPROVE","eligibilityConfirmed":true,"expectedVersion":3}
```
Response data e.g.:
```json
{"registrationId":"<uuid>","status":"APPROVED","ticketIssued":true,"version":4}
```
When capacity full: status WAITLISTED, ticketIssued false. If originally rejected or stale version, conflict. No QR secret returned to approving admin.

Score draft:
```json
{
  "expectedVersion":2,
  "criteria":[
    {"criterionId":"<uuid-1>","points":38},
    {"criterionId":"<uuid-2>","points":28},
    {"criterionId":"<uuid-3>","points":18},
    {"criterionId":"<uuid-4>","points":9}
  ]
}
```
DB derives total 93 and returns missing criteria info; finalize endpoint requires version from latest persisted draft. Brain Blitz accepts correctCount (0–20) under its misi definition; derives score.

Check-in resolve:
```json
{"token":"<opaque-uuid-v4>"}
```
Returns only authorized minimum identity (participant name, employee display reference if allowed, ticket status, team name, attendance). Confirmation never trusts prior resolve status and revalidates transactionally.

#### B.9.3 Error code registry (minimum)

AUTH_REQUIRED, ACCOUNT_UNVERIFIED, ACCOUNT_DISABLED, FORBIDDEN, EVENT_SCOPE_MISMATCH (sanitize as not found if necessary), EVENT_NOT_OPEN, REGISTRATION_DUPLICATE, EMPLOYEE_ID_DUPLICATE, TERMS_VERSION_CHANGED, REVIEW_CUTOFF, WAITLIST_NOT_NEXT, INVALID_TRANSITION, STALE_VERSION, IDEMPOTENCY_CONFLICT, POOL_CHANGED, TEAM_INFEASIBLE, TEAM_CAPACITY, TEAM_NOT_READY, SLOT_CAPACITY, SCHEDULE_CONFLICT, JUDGE_CONFLICT, JUDGE_NOT_ASSIGNED, TICKET_INVALID, CHECKIN_WINDOW_CLOSED, ALREADY_CHECKED_IN (success status), TEAM_NOT_ELIGIBLE, SCORE_INVALID, SCORE_FINALIZED, RESULTS_NOT_READY, RATE_LIMITED, INTERNAL_ERROR.

<a id="b10"></a>

### B.10 · Repository and code organization proposal

```text
unitera/
  AGENTS.md
  README.md
  .env.example
  .gitignore
  package.json
  package-lock.json
  next.config.ts
  tsconfig.json
  vitest.config.ts
  playwright.config.ts
  UNITERA-PRD-COMPLETE.md     # satu canonical PRD
  docs/                      # optional phase progress/ADR/test record, bukan PRD tandingan
  src/
    app/
      (public)/
      (auth)/
      (participant)/participant/
      (admin)/admin/
      (staff)/staff/
      (judge)/judge/
      api/v1/
      auth/callback/route.ts
      layout.tsx
      error.tsx
      globals.css
    components/
      ui/
      layout/
      feedback/
    features/
      identity/
      events/
      registrations/
      tickets/
      attendance/
      teams/
      missions/
      scheduling/
      scoring/
      leaderboard/
      reports/
      announcements/
      audit/
    lib/
      supabase/                   # browser/auth and server cookie-aware clients separated
      auth/                       # verified identity; role/permission helpers
      validation/
      errors/
      logger/
      config/
      export/
    types/
      database.generated.ts
      dto.ts
    proxy.ts                       # or version-appropriate auth refresh entrypoint
  supabase/
    config.toml
    migrations/
    seed.sql                       # synthetic data only
    tests/                         # integration/RLS/constraint test
  tests/
    unit/
    integration/
    e2e/
  public/
  .github/workflows/
```

Each feature may contain schema.ts, types.ts, components/, service.server.ts, repository.server.ts, and tests as needed, without forcing empty scaffolding. Server-only imports explicitly protected. Keep route handlers thin. No secrets prefixed NEXT_PUBLIC_. Use generated DB types for RPC shapes and explicit DTO projection. Avoid unrestricted barrel imports that cross server/client boundary.

#### UI state and fetch approach

- Server components for data reads and initial render; client components for form, camera, interactive table, charts, dialogs. Avoid global state for server data unnecessarily.
- Server is authoritative. After mutations, refresh/invalidate scoped read; dashboard count from SQL query and not manual increment in browser.
- Public pages may use safe caching/revalidation on sanitized content; session/private data no-store. Never cache a response with auth cookies in shared cache.
- All pages handle loading skeleton, empty, error, forbidden, success; registration form validation per step, full validation at submit.
- Scanner uses browser camera permissions over secure origin and library selected before scanner implementation; no camera stream persisted. If permission denied/unsupported, show manual lookup.
- Mobile participant navigation prioritizes Ticket, Team, Schedule, Leaderboard, Profile. Admin dense tables with filters and confirmation dialogs for destructive/status actions. Design system separate next deliverable.

<a id="b11"></a>

### B.11 · Deployment + environment plan

| Environment | Data | Auth & usage |
|---|---|---|
| Local | Supabase CLI/local dev stack or separate dev project, synthetic seed | developer tests, local mail catcher/testing |
| Preview/staging | Separate Supabase project and Auth config, synthetic UAT data | Vercel preview/staging domain allowlist, QA; never production secrets |
| Production | Separate Supabase DB/Auth/Storage project, approved data | approved domain + TLS, custom SMTP, production-only keys, access control |

Environment variable names baseline: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or project-compatible anon key), server-only secret/legacy service role key restricted to Auth provisioning, APP_BASE_URL, configuration for safe logging. Migrations use project/environment specific credentials outside repo; no raw secrets in .env.example. Preview deployments cannot connect to production data. Verify allowed redirect URLs for confirmation/reset/invite, no open redirect. SMTP production gate must include sender domain/credentials, email deliverability, volume and rate limit rehearsal; built-in Supabase SMTP is intended for limited testing, not 200 real participants.

Database: commit migrations; apply to local/staging first, check drift, back up, plan backward-compatible changes, human approval before prod migration. No automated production reset. Application deploy rollback to last known good commit only if schema compatibility checked; DB rollback via forward-fix or tested restore, not destructive down migration on live data.

#### Operational targets (proposed/testable, not measured)

- 200 approved persons baseline, synthetic load of 200 unique registrations, 20 concurrent submitters with seeded/auth test users plus burst test of approval race, 10 concurrent check-in operations and 20 concurrent judge updates. Test lobby schedule plausibility and compare browser/mobile devices; tune based on production plan.
- Target p95 main API read and check-in confirmation ≤ 2 s under representative staging workload and region/network. Measure end-to-end separately; camera scan/operator time not included.
- Provisional leaderboard poll 15 s visible tab, use randomized jitter/backoff; load test 200 viewers (about 13.3 average requests/s if all poll every 15s); avoid per-second polling, consider more efficient safe cached public snapshot if necessary.
- RPO/RTO initial target proposal: recover ≤ 15 min recent data loss and restore usable critical service ≤ 60 min during event if infrastructure, budget and rehearsal support it. If selected plan cannot meet this, revise explicitly and approve before live. Do not claim point-in-time recovery on an unverified plan.
- Configure backup schedule and retention, take pre-event snapshot/backup, test restore to isolated project. Real target and cadence depend on purchased tier and operational SOP.

Monitoring: structured requestId, route, duration, safe error code, event ID, actor reference (restricted), audit of critical actions; alert on elevated 5xx, auth email errors, check-in failures/latency, unusual token lookup volume, DB lock waits. No password, cookie, authorization header, token or raw form/QR logged. Production incident checklist and owner contacts to be set before event.

<a id="b12"></a>

### B.12 · Test strategy & acceptance gates

| Level | Tool | Focus |
|---|---|---|
| Unit | Vitest | normalization, form schemas, rank/tie, deterministic team generator, schedule conflict math, score sums |
| DB | pgTAP or integration tests with local Supabase | constraints, schema, grants/RLS, direct RPC permissions, atomicity and concurrency |
| API/integration | Vitest or test runner + local test DB | contracts, error mapping, idempotency, transactions, auth, stale writes |
| Browser end-to-end | Playwright | public → register/verify → approval → QR → assigned team/schedule → check-in → judge score → final leaderboard |
| UAT | Actual test devices and staff | mobile camera, manual fallback, judging role, reports, leaderboard, operator SOP |
| Performance | Scripted concurrent workload | staging metrics, p95, duplicate/race, lock waits and polling |

#### Required scenarios (linked to PRD)

| IDs / requirement family | Test evidence |
|---|---|
| REG-01..05 / AUTH-01..02 | verified signup/resume, submit invalid/duplicate, closed registration, role/ownership cross-account denial |
| APR-02..05 | 199 approved + two concurrent approvals means exactly 200 approved, other waitlisted; FIFO promotion and cancel/revoke consistency |
| TEAM-01..06 | 200 and 197 pool, mixed/unbalanced depts, deterministic seed, no duplicate, infeasible 6, stale pool, draft hidden, lock enforcement |
| TKT-01..03 / CHK-01..05 | approval+tkt atomic, revoked/invalid token rejected, two concurrent confirmations one PRESENT row, correct original time, window check, camera fallback |
| SCH-01..03 | overlapping team or judge, same zone overlaps, capacity, missing coverage, event mismatch FK, stale schedule |
| MIS-02 / SCR-01..03 | assigned judge only, negative or excessive scores, missing/duplicate criterion, draft excluded, finalize replay, reopen audit, Brain Blitz score formula |
| LDB-01..03 | totals verify independently, pending scores excluded, 1/1/3 tie, DNS/DQ unranked, publish blocked if incomplete, immutable previous snapshot on revision |
| REP-01..02 / AUD-01 | report count source matched, formula injection handling, restricted export, no raw tokens/PII leakage in public/audit |
| Security bypass | call API RPC directly with wrong actor/event, role disabled, anonymous, forged status, stale JWT/profile disabled; no cross-event leakage |
| Failure recovery | timeout after commit + same idempotency key, duplicate submit, failed invite reconciliation, SMTP error, migration and restore rehearsal |

Tests use isolated synthetic database. Never run destructive tests or seeds against production. No code/build/test has been executed as part of this design document; evidence required in implementation.

<a id="b13"></a>

### B.13 · Implementation approach for Codex

Rencanakan phase bersama pemilik proyek menggunakan bagian E, bukan penomoran milestone lama. P0/P1/P2 adalah cakupan produk, bukan phase. Pecah tugas berdasarkan outcome vertical slice, dependency, requirement IDs dan evidence. Contoh task: implement APR-03/TKT-01 atomik setelah schema/identity/permission siap; uji last-seat race dan retry tanpa mengubah area lain. Jangan menjalankan task ini sebelum phase dan implementation plan disetujui.

Definition of Done dan template phase proposal ada di E.5–E.6.

<a id="b14"></a>

### B.14 · Remaining decisions and handoff

Daftar O-01–O-15 di E.2 merupakan decision register konsolidasi. Konfirmasi versi resmi dan validasi hosting/RPC sebelum implementasi yang bergantung padanya. Review desain D sebelum code UI. Konfirmasi aturan/rubrik/skema sebelum business logic dan data migration. Semua pekerjaan real-production tunduk pada gate A.16 dan 09.4. Jangan memisahkan spesifikasi produk/teknis menjadi requirement tandingan.

<a id="b15"></a>

### B.15 · Official technical references consulted

These are implementation references, not evidence that UNITERA has been built. Re-check the official guides and package compatibility before dependency/implementation planning.

- Next.js App Router authentication and DAL: https://nextjs.org/docs/app/guides/authentication
- Supabase SSR client / identity verification: https://supabase.com/docs/guides/auth/server-side/creating-a-client?environment=route-handler&framework=nextjs
- Supabase RLS: https://supabase.com/docs/guides/database/postgres/row-level-security
- Supabase functions: https://supabase.com/docs/guides/database/functions
- Supabase non-exposed security definer helpers: https://supabase.com/kb/troubleshooting/do-i-need-to-expose-security-definer-functions-in-row-level-security-policies-iI0uOw
- Supabase custom schemas: https://supabase.com/docs/guides/api/using-custom-schemas (do not blindly apply broad example GRANTs; use least privilege)
- PostgreSQL explicit locking: https://www.postgresql.org/docs/current/explicit-locking.html
- Supabase custom SMTP: https://supabase.com/docs/guides/auth/auth-smtp
- Supabase production checklist: https://supabase.com/docs/guides/deployment/going-into-prod
- Vercel environments: https://vercel.com/docs/deployments/environments

---
**Revision history:** v1.0 — modular monolith, full system boundaries, data dictionary, ERD, state guards, permission model, atomic workflows, API specification, repo structure, testing and deployment plan.

---

<a id="layar"></a>



## Lampiran C · Checklist pengalaman per layar

Checklist interaksi per role, dipadukan dengan desain V3 yang dijabarkan di D. Semua fitur di bawah merupakan sasaran desain produksi, bukan bukti implementasi. D.6 memerinci setiap route dan state.

### C.1 Halaman publik

- Bedakan registrasi yang belum dibuka, terbuka, penuh dengan antrean yang diizinkan, dan ditutup.
- Tombol pada halaman publik harus mencerminkan aturan saat itu. Server tetap memvalidasi ketika formulir dikirim.
- Sajikan aturan terkini, tanggal dan venue yang telah disahkan. Hindari placeholder ketika membuka pendaftaran riil.
- Detail empat arena dapat dijangkau dengan sentuhan dan keyboard. Setelah dialog ditutup, fokus kembali ke pemicunya.
- Saat klasemen belum dibuka, jelaskan status ketersediaannya. Saat tersedia, hindari identitas personal dan tampilkan status hasil serta waktu pembaruan.

### C.2 Account & onboarding

Routes /register, /login, /auth/callback, /reset-password.
- Desktop left cinematic brand visual, right focused form; mobile illustration panel is hidden to minimize scrolling.
- Step 1 Account: company email, password, confirm password, visible helper, submit. Production follows PRD/Auth contract; no simulated passwords.
- Step 2 Email verification: email displayed, resend with rate-limit feedback, use alternate email via controlled flow, success route to continuation. No fake delivery confirmation.
- Step 3 Verified registration: name, employee ID, department, WhatsApp, optional work area/preference. Terms version actual backend; form uses verified email read-only.
- Step 4 Review: values grouped, consent checkbox and link to approved terms, submit and loading. Success displays tracking ID, pending status and portal CTA.
- Login: email/password, forgot/reset, return to requested authorized page, no role self-assignment.
- Failed verification, duplicate ID, event closed, pending account, rate limit handles clear message; focus error summary; preserve allowed form values.
- No PII, passwords, or real ticket tokens in demo.

### C.3 Participant portal — Mobile-first command in user's pocket

Primary nav Home, Ticket, Team, Schedule, Ranking. Header profile/announcements.
- Home: greeting, registration badge and next action; approved home shows prominent team card, QR ticket, next mission, progress. Pending/Waitlist/Rejected/Cancelled states replace ticket and team with explanatory status + appropriate action.
- Registration status: number, current decision, approval time/reason if appropriate, waitlist explanation, controlled cancellation if eligible.
- Ticket: dark teal header wordmark, name/ID, team if published, white QR area, attendance state; link to support on invalid/revoked.
- Team: name, number, roster, captain and department. Before publish: "Panitia sedang menyiapkan tim." Prevent accidental display of draft data.
- Schedule: next mission highlighted, list grouped time/zone, session details, changes/announcements. No conflict or unpublished schedule exposed.
- Mission progress: 4 outcomes; completed score, scheduled, awaiting score, DNS/DQ distinct; current provisional totals.
- Leaderboard: team names, rank, points, missions rated; provisional versus final clearly labeled, shared rank consistent with PRD; unranked outcomes separated.
- Profile: permitted data only, restricted employee ID/name changes via verified process; settings/announcements accessed without overloading primary nav.

### C.4 Admin operations

Route /admin; sidebar and header context. Desktop-first, clean light data workspace with dark brand sidebar.
- Overview: four KPI (approved/capacity, pending queue, team readiness, attendance); registration bar chart + readiness progress; latest queue table and actionable links. No marketing hero.
- Registration queue and participants: search name/ID/dept, status filter, count, pagination, detail panel. Approval requires verification and quota/status display; rejection reason; waitlist FIFO info; actions disabled/visible with permission. No bulk approve at expense of cap checks. Confirm and show server response, handle stale state.
- Team Generator: settings method/min/max, eligible pool count, estimate, warning infeasible, Generate Draft; preview roster and department distribution. Manual move/swap with buttons, captain check, publish confirmation, locked state. Stale preview reload and validation guard. No automatic publish or regeneration of published state.
- Mission management: mission list, zone, duration, score limits, rubric; form with sum-of-max validation and lock notices.
- Schedule: session grid/table, timeline option on desktop, batch/round/zone, team assignments and judge; overlap/capacity/conflict errors shown inline; publish dialog summarizes coverage and conflict readiness.
- Attendance admin: status filters, unique presence and exception actions; correction with reason, audit; no hidden duplicate count.
- Scoring admin: progress by misi/team, assigned judge, draft/final/incomplete status, score details read; reopen reason and final publication guard. Admin does not impersonate judge to enter untracked score.
- Leaderboard: provisional/final, mission completeness, eligibility, rank tie policy, publish gate, immutable final snapshot status and revision notice.
- Reports: report type, filter range/status, row counts, export chosen format; restricted fields. Access control and export audit.
- Announcements: draft preview, audiences, publication.
- Event settings: separate sections basics, registration windows, capacity/team size, competition rules, branding; validation against existing data and confirmation on critical changes.
- Staff/permissions: invite, role/scope, status and assigned mission, no privilege self-selection; active/disabled.
- Activity logs: timestamp, actor role, safe object, action, reason and detail. No sensitive raw tokens or password.
- Empty/error/loading: show meaningful message and retry. Mobile admin compress menu and use controlled table scroll; desktop navigation role-aware.

### C.5 Registration staff

Route /staff/check-in, /staff/history. Single task-focused screen.
- Gate status and current event.
- Camera viewfinder in production, permissions request only on user intent; fallback manual lookup. A demo must not be mistaken for a real camera/scanner implementation.
- On resolved token: minimal identity, ticket valid/invalid/revoked, previous check-in status.
- Primary "Konfirmasi kehadiran" visible only for eligible record. Check-in requires server revalidation.
- Success/failure feedback not solely color. Duplicate returns existing timestamp, no second count. Manual search and retry remain accessible. History limited to assigned authorized data.

### C.6 Judge portal

Route /judge, assigned sessions, score form, submission history.
- Assigned list: mission/zone, time, team count and status.
- Score screen: team context, current mission, rubrik per criterion, maximum and integer score input; live total estimate with backend authoritative calculation.
- Brain Blitz count correct 0–20 → backend points ×5, not editable total.
- Save draft, final submission confirmation; if final, locked/read-only. Check range, required criteria, assignment, state, stale version.
- DNS/DQ and exceptional reopen controlled by authorized admin. Show previous revision reason when appropriate.

### C.7 Live Display (P1)

Distinct TV layout reserved after P0: dark teal, large readable rank table, next mission, announcement. Controls/rotation managed by admin; no private participant data, no uncontrolled auto-motion, preview display, status provisional/final, audience-friendly 16:9. Not included in P0.

### C.8 Content design and accessibility

- UI language Indonesian, friendly professional second person "kamu" on participant view, neutral concise instructions for operations. Preserve product name, mission names and standard technical labels where users understand them.
- Avoid decorative numbers, redundant headings and filler badges. Context labels explain role, page, zone, or state.
- Contrast: normal >=4.5:1, focus/boundary/nontext >=3:1 as applicable; verify every V3 pair in context.
- Visible labels, consistent instructions, descriptive error prevention; keyboard-only access and touch alternative.
- Use accessible status text; announce contextual change on approval/check-in/score without unexpectedly moving focus. Move focus only for modal, page route and failed submit summary appropriately.
- Alt text for meaningful illustrations, decorative assets skipped; chart accessible description/table.
- Focus ring visible light and dark. Maintain reading order and heading hierarchy.
- No disabled zoom, no hover-only control, no drag-only assignment, no color-only score/zone, no fake loading.
- Live status should not refresh while editing; cooldown/rate limits and errors should preserve action context.

### C.9 Pemeriksaan akhir desain

- [ ] Navigasi dapat digunakan dengan keyboard dan fokus kembali ke elemen yang benar.
- [ ] Ponsel sempit tetap menampilkan tombol utama, pesan kesalahan, nomor tiket dan langkah berikut.
- [ ] Pesan status dan hasil tindakan dapat dimengerti tanpa bergantung pada warna.
- [ ] Portal tidak menampilkan data tim atau jadwal yang masih draf.
- [ ] Angka dan posisi peringkat dapat ditinjau ulang tanpa menunggu animasi.
- [ ] Ekspor dan grafik mempunyai definisi populasi yang sama.
- [ ] Tampilan operasional diuji ketika kosong, memuat, gagal, kedaluwarsa, tanpa izin dan setelah retry.
- [ ] Konten penting tetap dapat dibaca dengan pengurangan gerak aktif.

[Kembali ke konteks](#identitas) · [Kebutuhan produk](#produk) · [Rancangan teknis](#teknis) · [Desain](#design)

<a id="visual"></a>
<a id="design"></a>
## D. Spesifikasi UI/UX lengkap — arah UNITERA V3

**Status desain:** arah visual V3 adalah rujukan terakhir yang dipulihkan, belum ada sign-off final. Token inti, konsep, tipografi, grafik dan komposisi yang tercatat dipertahankan; ukuran, layout grid, semantic state, motion detail dan microcopy di bawah adalah default desain produksi yang diusulkan untuk review. Jangan membuat desain lain hanya karena generator komponen memiliki tema bawaan. Codex boleh mengusulkan perubahan dengan alasan dan preview. Spesifikasi ini dapat dibaca tanpa membuka prototype atau asset eksternal.

### D.1 Creative direction — Indonesian Expedition / Team Challenge

UNITERA bukan dashboard startup generik dan bukan game videogame. Identitasnya berupa poster event petualangan Indonesia yang menyampaikan solidaritas, sense of achievement dan kerja sama lintas departemen. Perjalanan: berangkat sendiri, dipertemukan menjadi tim, berkolaborasi di arena, mencapai satu hasil bersama. Hero perayaan mengandung alam Indonesia, karakter penjelajah dalam busana casual work/adventure, bendera, sawah/pegunungan, matahari dan garis kontur. Ini metafora kampanye, bukan syarat mendaki atau lokasi nyata.

- **Brand core:** UNITERA; tagline institusional "Unite. Challenge. Achieve."; kampanye publik "Beda divisi, satu tim.".
- **Logo:** wordmark UNITERA, karakter huruf besar tebal dalam teal, bentuk lettering custom melengkung ringan, garis/bayangan keras merah yang tidak mengurangi keterbacaan. Simbol kecil puncak gunung dan matahari. Gunakan wordmark sederhana yang terbaca jika aset logo belum ada; jangan meniru logo penyelenggara atau brand referensi.
- **Public / acquisition:** editorial festival poster, full-bleed illustration, hierarchy title→tagline→primary CTA; cream paper background, frame alam pada tepi dan bawah. Bukan sekumpulan bento cards pada hero.
- **Participant:** light app surface, navigasi ringkas, fokus tindakan yang dibutuhkan sekarang (status, tiket, jadwal), motif peta/kontur/arena terkontrol.
- **Admin:** dark teal sidebar, workspace tenang, tabel jelas, bentuk sederhana, data density lebih tinggi; jangan membawa hero atau parallax ke tabel.
- **Staff/judge:** task-first, tangan satu/layar ponsel, high contrast, ruang stabil untuk hasil scan atau skor. Hindari dekorasi yang mengambil ruang kamera dan action.
- **Do not:** gradient neon, purple SaaS default, glass blur berlebihan, ikon emoji untuk kontrol, text art acak, dummy sponsor, badge tanpa fungsi, foto yang tidak berkaitan dengan event, copy generik, dashboard penuh efek, hardcoded testimonial/statistik, menyebut demo production-ready.

### D.2 Design tokens — nilai inti dan sistem semantik

| Nama token | Nilai | Pemakaian |
|---|---|---|
| brand-ink | #073D46 | Judul, logo, teks primer, sidebar |
| brand-lettering | #093C48 | Huruf poster UNITERA |
| brand-primary | #063D46 | Tombol operasional; teks putih |
| brand-primary-hover | #006059 | Hover/active operasional; teks putih |
| campaign-action | #D83B18 | CTA daftar; teks putih, terpisah dari destructive |
| campaign-action-hover | #BD3215 | CTA hover |
| campaign-shadow | #922913 | Offset 2–4 px tombol poster, bukan kartu admin |
| brand-sun | #FFC347 | Aksen, active nav dengan teks teal |
| brand-ornament | #E5431E | Ornamen, tidak otomatis untuk body text |
| canvas-cream | #FFF5DD | Landing, registration dan participant backdrop |
| canvas-warm | #FFF2D4 | Hero/footer callout |
| surface-default | #FFFFFF | Kontrol, kartu, QR quiet zone |
| surface-app | #F7F8F3 | Workspace admin (usulan) |
| text-secondary | #475D5E | Helper, metadata |
| border-subtle | #D2D9CF | Divider dekoratif; bukan satu-satunya batas kontrol |
| border-control | #708581 | Outline kontrol ketika diperlukan (usulan) |
| focus-visible | #006059 | Focus ring 2 px dengan offset 3 px, gunakan cream/white ring di sidebar |
| success-bg / fg | #D9F0E5 / #07583F | Approved, checked-in, completed; icon + label |
| warning-bg / fg | #FFF0C2 / #795000 | Pending, waitlist, incomplete, stale |
| danger-bg / fg | #FDE3DC / #9B2720 | Rejected, revoked, invalid, error |
| info-bg / fg | #E0F0EF / #07565C | Scheduled, draft, informational |
| neutral-bg / fg | #EDF1EC / #475D5E | Cancelled/archived/disabled normal |

Nilai core diambil dari desain V3. Nilai app surface, state dan focus adalah rekomendasi produksi. Pengukuran pasangan core: white/#D83B18 ≈4.61:1, white/#063D46 ≈11.91:1, #073D46/#FFF5DD ≈10.97:1, #475D5E/#FFF5DD ≈6.46:1, #073D46/#FFC347 ≈7.45:1. Verifikasi lagi setiap pasangan aktual termasuk hover, overlay, focus dan disabled; jangan menurunkan opacity teks penting. Jangan gunakan CTA merah sebagai indikasi error tanpa label. Semua warna melalui semantic CSS variables dan pemetaan tema Tailwind/shadcn, bukan raw hex berulang di komponen.

Contoh kontrak variabel, bukan source code aplikasi:

```css
:root {
  --brand-ink: #073D46;
  --primary: #063D46;
  --primary-hover: #006059;
  --primary-foreground: #FFFFFF;
  --campaign-action: #D83B18;
  --campaign-action-hover: #BD3215;
  --campaign-shadow: #922913;
  --brand-sun: #FFC347;
  --background: #FFF5DD;
  --foreground: #073D46;
  --surface: #FFFFFF;
  --app-background: #F7F8F3;
  --muted-foreground: #475D5E;
  --border: #D2D9CF;
  --input-border: #708581;
  --ring: #006059;
  --radius-control: 10px;
  --radius-panel: 16px;
  --radius-ticket: 20px;
  --duration-fast: 150ms;
  --duration-standard: 240ms;
  --ease-standard: cubic-bezier(.22,.61,.36,1);
}
```

### D.3 Typography, ruang, grid dan bentuk

| Role | Font / weight | Desktop | Mobile | Line height |
|---|---|---|---|---|
| Wordmark hero | Space Grotesk 700, custom visual wordmark optional | clamp(76px, 11vw, 164px) | clamp(46px, 15vw, 78px) | 0.98–1.08 |
| Display section | Space Grotesk 700 | 48–64 px | 30–38 px | 1.12 |
| Page H1 | Space Grotesk 700 | 32–40 px | 28–32 px | 1.2 |
| Section H2 | Space Grotesk 700 | 24–28 px | 22–24 px | 1.25 |
| Card H3 | Space Grotesk 700 / Inter 600 | 18–20 px | 18–20 px | 1.35 |
| Body / form | Inter 400/500 | 16 px | 16 px | 1.5 |
| Table detail | Inter 400/500 | 14 px | 14–16 px | 1.45 |
| Caption / labels | Inter 500 | 12–14 px | 13–14 px | 1.4 |
| Score / counters | Space Grotesk 700 + tabular nums | 30–52 px | 24–44 px | 1.12 |

- Wordmark tidak wajib fixed size; fit viewport, jangan memotong judul. Teks tetap nyata/accessible walaupun ada artwork lettering.
- Font fallback: Space Grotesk → system sans-serif; Inter → system sans-serif; font licensed/self-hosted bila tersedia. Tidak perlu font baru tanpa kebutuhan.
- Spacing scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96 px. Public section padding 64–96 desktop, 40–56 mobile. Admin card padding 20–24, row min 48; participant cards 16–20; form inputs 48–52 high. Use min height, bukan fixed height text.
- Public content max-width 1240–1320 px; central hero full bleed; header inner margin 48–64 desktop, 16–20 mobile. Public 12-column desktop, 8 tablet, 4 mobile; section max 72ch; form max 480–520 px. Landing focal line single; next section visible as cue jika memungkinkan.
- Admin sidebar 240–256 px desktop, collapse 72–80 px only if labels still accessible; header 64–72 px; content margin 24–32 desktop, 16 mobile; content max-width 1600 pada wide desktop; grid KPI 4/2/1 berdasarkan ruang. Table container scroll horizontal hanya jika dibutuhkan, bukan body.
- Participant shell max width 1100 px desktop, content max 760 px untuk ticket/form; mobile 16 px horizontal, bottom nav 64–72 px + safe area, beri padding bawah konten agar CTA tidak tertutup. Judge/staff max readable task region 680–820 px.
- Radius: 10 px button/control, 16 panel, 20 ticket, modal 20. Elevation: tipis untuk sticky header/dialog, card mostly 1px border. Shadow keras hanya tombol hero sebagai ciri poster.
- Target touch minimum 44×44 CSS px untuk semua kontrol; jarak antar target 8 px kecuali tabel dengan grouping yang tetap accessible. Icon 18/20/24 px outline konsisten; gunakan library icon satu keluarga (Lucide/shadcn-compatible jika tersedia) dan accessible label. Tidak pakai emoji sebagai navigasi aplikasi.

### D.4 Responsiveness dan shell

| Width | Public / account | Participant | Admin | Staff & Judge |
|---|---|---|---|---|
| 320–619 | Header logo + menu; poster crop aman; section stack, arena 1 kolom jika tidak cukup, 2 bila layak; form satu kolom tanpa panel ilustrasi | Bottom nav 5 item + profile header; QR center, kartu next action stack | Sidebar drawer, cards KPI 1–2, table scroll atau list ringkas; filter sheet | Tampilan vertikal, kamera/form, CTA sticky hanya jika tidak menutupi input/hasil |
| 620–849 | Grid arena 2, hero lebih lebar; form tetap fokus | 2 card grid bila min width, heading jelas | Sidebar drawer/collapse, 2 KPI per row | 2 kolom hanya bila cukup ruang |
| 850–999 | Desktop navigation jika muat; split visual/form | Sidebar/nav pendek opsional, max width | Compact layout, prioritaskan daftar & action | Layout dua panel jika membantu |
| ≥1000 | Full desktop nav, split auth, grid 4 arena | Header & top nav atau sidebar compact, ticket/schedule side by side | Sidebar penuh, empat KPI, chart + readiness, table penuh | Content centered; kamera/identitas atau form/summary side-by-side |

Ukuran 365/620/850/1000 berasal dari referensi prototype sebagai titik perubahan; gunakan breakpoint CSS berdasarkan content, validasi 320, 375, 768, 1024, 1440 dan 1920 CSS px + 200% browser zoom. Pada ponsel jangan mengandalkan hover. Semua menu/dialog keyboard accessible; drawer mengunci scroll body hanya saat terbuka, close dengan Escape, restore focus. Pada layar operator sempit gunakan label inti, scroll terkontrol, jangan menyembunyikan critical fields.

### D.5 Blueprint visual detail

Blueprint ASCII berikut merupakan layout hierarchy, bukan desain dengan dimensi absolut. Gambar berasal dari creative direction, tidak perlu mengimpor screenshot sebagai UI.

**Home desktop / campaign**

```text
┌──────────────────────────────────────────────────────────────────┐
│ UNITERA     Tentang  Arena  Jadwal  FAQ  Klasemen      Masuk       │
│                                                                  │
│  [figur kiri + bendera]      U N I T E R A       [figur kanan]    │
│                        Beda divisi, satu tim.                    │
│                           [Daftar sekarang →]                    │
│         sawah / horizon / gunung / tekstur kertas / matahari      │
├──────────────────────────────────────────────────────────────────┤
│                        Ketemu di arena!                          │
│         daftar sendiri → satu tim → selesaikan 4 misi             │
├──────────────────────────────────────────────────────────────────┤
│     Mind Maze     Build Lab       Brain Blitz   Strategy Room    │
│     [artwork]      [artwork]       [artwork]       [artwork]       │
│     deskripsi     deskripsi       deskripsi      deskripsi       │
├──────────────────────────────────────────────────────────────────┤
│        Jadwal umum     │      Tanya jawab / aturan               │
│        kuota/status    │      siapa, tim, QR, check-in, skor      │
├──────────────────────────────────────────────────────────────────┤
│      Daftar UNITERA atau pantau status + footer kontak resmi      │
└──────────────────────────────────────────────────────────────────┘
```
- Header gunakan wordmark kecil/simbol, navigasi anchor atau route; mobile menu hamburger, CTA primer tidak bersaing dengan banyak tombol.
- Hero tinggi desktop sekitar 640–800 px berdasarkan viewport, mobile 540–680 px diuji terhadap isi. Ilustrasi satu komposisi editorial, figur di sisi kiri/kanan, ruang baca bebas di tengah, gunung/sawah di bawah. Judul teal dengan offset merah; CTA daftar merah dan shadow hard offset. Jika artwork tidak tersedia, tampilkan warna cream, judul nyata dan ilustrasi placeholder lokal yang jelas hanya dalam development; jangan memakai gambar stock acak atau membuat halaman tidak dapat dipakai.
- "Ketemu di arena!" latar teal gelap, heading cream, penjelasan singkat, diagram 3 langkah yang bermakna. Arena grid empat kartu pada desktop, artwork tiap misi konsisten rasio (4:3), judul, deskripsi satu–dua kalimat, durasi dan skor maksimal. Klik kartu terarah ke detail misi, tombol "Lihat aturan", keyboard.
- Daftar/masuk CTA dan kuota mengikuti keadaan registrasi real dari server. Jika jadwal belum publish, tampilkan informasi begini: "Jadwal rinci akan diumumkan panitia." Tanggal/venue fiktif hanya dev; production tidak mengarang nama atau sponsor.

**Registration / login desktop**

```text
┌────────────────────────────┬─────────────────────────────────────┐
│ UNITERA / artwork          │ Kembali    [step 1—4 label aktif]    │
│ poster expedition          │ Data peserta                        │
│ Beda divisi, satu tim.     │ [Nama lengkap]                      │
│ visual supporting copy     │ [Nomor pekerja] [Departemen]        │
│                            │ [WA] [Area kerja (opsional)]        │
│                            │ [Preferensi (opsional)]             │
│                            │ [Kembali] [Lanjutkan/tinjau data →]  │
└────────────────────────────┴─────────────────────────────────────┘
```
Mobile panel kiri hilang, compact logo, stepper text "Langkah 3 dari 4", heading, progress, labels, input, action. Stepper bukan navigation bebas melompati verification. Error per field + summary focusable pada submit gagal; data bukan rahasia tetap di form; tidak menyimpan password/QR ke localStorage. Password reveal button aria label dan status. Login/reset jangan memunculkan role selector; sesudah session verified pilih area hanya untuk role yang memang dimiliki.

**Participant home + ticket mobile**

```text
┌──────────────────────┐
│ UNITERA        profil│
│ Halo, {nama}          │
│ [Status]              │
│ Tindakan berikutnya   │
│ [Buka tiket QR →]     │
│ ┌──────────────────┐ │
│ │ Tim {nama}       │ │
│ │ Ketua & anggota  │ │
│ └──────────────────┘ │
│ Misi berikutnya       │
│ Waktu · Zona · nama   │
│ 2/4 misi · 185/400    │
│ Pengumuman            │
│ Home Tiket Tim Jadwal │
│ Ranking (5 item)      │
└──────────────────────┘
```
- Approved home: next action tiket sebelum check-in; sesudah hadir prioritaskan jadwal misi. Pending/Waitlist/Rejected/Cancelled: tampilkan hero status dan tindakan nyata, sembunyikan QR aktif; tim/jadwal unavailable daripada dummy. Pending case boleh buka halaman tim/jadwal dengan explanation.
- Ticket card: creme page, dark-teal top block wordmark, name, ID pekerja masked bila sesuai SOP, team jika published, white QR block center cukup besar (target 220–300 px pada mobile dengan quiet zone), human-readable ticket number, status attendance dan jam. Jaga contrast hitam/putih QR, bentuk standar tanpa logo overlay; no screenshot-as-token. Tombol fullscreen ticket opsional, bukan requirement P0. QR invalid/revoked tidak dirender; CTA bantuan. Unduhan tiket tidak wajib P0; jika ditambahkan kaji kebijakan credential.
- Bottom nav: Home, Tiket, Tim, Jadwal, Ranking. Ikon outline + teks, active yellow/teal, aria-current, safe area. Profile dan announcement di header. No extra menu item demi dekorasi.

**Admin dashboard**

```text
┌─────────────────┬──────────────────────────────────────────────────────┐
│ UNITERA         │ Ringkasan acara                 [event] [akun]      │
│ Ringkasan       │ Pantau proses dan kesiapan operasional               │
│ Registrasi      │ [Disetujui] [Menunggu] [Tim siap] [Check-in]          │
│ Peserta         │ ┌ Registrasi per hari ──────┐ ┌ Kesiapan acara ──┐ │
│ Pengaturan tim  │ │ chart dengan axis/units   │ │ roster/jadwal    │ │
│ Misi & jadwal   │ └───────────────────────────┘ └──────────────────┘ │
│ Kehadiran       │ Pendaftaran terbaru      [Tinjau pendaftar →]        │
│ Skor & ranking  │ Nama | Departemen | Status | Waktu | Tindakan       │
│ Laporan         │ ...                                                  │
│ Pengumuman      │                                                      │
│ Pengaturan      │                                                      │
│ Staff & Audit   │                                                      │
└─────────────────┴──────────────────────────────────────────────────────┘
```
- Sidebar teal penuh, active yellow pill dengan teks teal, grouping Operasional/Manajemen only when adds meaning. Header event context visible, profile/log out. No marketing gradients.
- Dashboard numbers from aggregated DB, show ratio approved/capacity and checked-in/eligible with named denominator; pending count; team readiness published/goal from current eligible pool, not always fixed 40. Click KPI goes to relevant prefiltered list. If zero data, cards show 0, empty chart message and CTA, no invented trend. Chart bars teal, focused bar yellow, tooltip time + count; accessible tabular alternative and filter time. Do not show fake percentage improvement without comparable data.
- Queue table sort/search/pagination server; filters persist in URL safe fields (not raw PII); count/empty state, selected row opens detail drawer/modal or page. Destructive action confirm + reason when required. Avoid action menu with ambiguous icons, row click and button should work independently.
- Detail team edit not drag-only; keyboard accessible move/swap selection with check on source/target capacity. Preview clear "Draf — belum terlihat oleh peserta." Publish/lock separate confirmations with warning and server result.

**Check-in and judging**

```text
┌──────────────────────┐   ┌──────────────────────┐
│ Check-in peserta     │   │ Penilaian misi        │
│ event · gate         │   │ Zona · tim · misi    │
│ [kamera/viewfinder]  │   │ Status Draft/Final   │
│ atau lookup manual   │   │ Kriteria A [  ]/40  │
│ ┌ Hasil pencarian ┐ │   │ Kriteria B [  ]/30  │
│ │ nama / tiket    │ │   │ Kriteria C [  ]/20  │
│ │ status hadir    │ │   │ Kriteria D [  ]/10  │
│ └─────────────────┘ │   │ Total  -- / 100      │
│ [Konfirmasi hadir]   │   │ [Simpan draf]        │
│ [Scan berikutnya]    │   │ [Tinjau/trm final]   │
└──────────────────────┘   └──────────────────────┘
```
- Scanner: ask camera permission after user action; show permission/error message and manual lookup as equally valid. Continuous scan paused when result appears, avoid repeated scans; server confirm only after matching identity; success includes first timestamp; duplicate same timestamp no second count; invalid no private data. "Scan berikutnya" resets scanner state, never attendance. No video recording.
- Judge: within assigned event/session show mission/team and schedule, min four members present status. Integer inputs with visible max; numeric keyboard where appropriate; show total client preview and server response authoritative; zeros are valid entries, blank is incomplete. Brain Blitz shows only correct_count 0–20 and calculated points. After save draft retain values; final dialog summary and warning locked; if stale explain reload and don't overwrite local edits. No operator timers requiring synchronization in P0.

<a id="screen-spec"></a>
### D.6 Screen specification — navigasi, isi, aksi dan acceptance UI

Setiap row melengkapi ID A.7, bukan mengganti business rules. Route plan berasal dari B.8; suffix/detail dapat dipilih setelah review asal tidak mengubah domain behavior. Seluruh view yang authorized harus memiliki loading, empty/context-not-ready, retryable error, forbidden, stale-data handling, success sesuai kondisi. Primary action hanya muncul jika allowed; server tetap memeriksa.

| ID layar / route | Isi dan urutan prioritas | Aksi, keadaan, acceptance |
|---|---|---|
| PUB-HOME / | Hero, info event resmi, 4 misi, 3 alur, FAQ, registrasi CTA, footer | Daftar saat open, penuh dengan waitlist jika berlaku, belum buka/closed explanation, masuk tetap tersedia; informasi event draft tidak bocor |
| PUB-EVENT /event/[slug] | Nama, deskripsi, eligibility, tanggal, venue, kuota, aturan, tautan | CTA sesuai state, slug tidak dikenal 404 aman, data terbit saja |
| PUB-MISSIONS /event/[slug]/missions | 4 artwork tiles, tujuan, instruksi ringkas, max score, durasi, aturan & FAQ | Detail accessible dan deep link; tanpa permainan digital V1 |
| PUB-SCHED /event/[slug]/schedule | Jadwal umum, zona waktu, venue, fase event | Hanya informasi published; jangan tampilkan roster privat; kosong bila belum publish |
| PUB-RANK /event/[slug]/leaderboard | Label provisional/final/review, waktu update, rank/name/score/completed count, unranked section | Refresh, polling sesuai izin; no participant PII, shared ranks, status jika belum terbit |
| AUTH-SIGNUP /register (step akun) | Email perusahaan, password, konfirmasi, persyaratan password, link login | Buat akun, validation, rate-limited; jangan otomatis jadikan registrasi approved |
| AUTH-VERIFY /register (step verifikasi) | Alamat tujuan, instruksi cek inbox, resend cooldown | Resend, login/ubah email via alur resmi; tidak pura-pura email terkirim; akun belum verified tidak submit |
| AUTH-FORM /register (step data) | Email read-only, nama, ID pekerja, department select, WA, area/preferensi opsional | Lanjut, kembali, inline errors, no JS-only validation; preserve allowed values |
| AUTH-REVIEW /register (step review) | Ringkasan identitas, consent versi ketentuan, edit link | Submit one idempotent application; success nomor + PENDING + portal CTA; rollback/retry on failure |
| AUTH-LOGIN /login | Email/password, forgot, link daftar, return path aman | Login → portal sesuai akses; invalid generic, disabled account handling, no demo role selection |
| AUTH-RESET /reset-password, /auth/callback | Request reset/verify callback, new password sesuai flow SDK | Token invalid/expired, safe redirect, no leakage; verified redirect to next allowed step |
| P-HOME /participant | Greeting, status, next action, team, schedule, progress, announcements | Pending status, approved ticket, checked-in next mission; no fabricated values; next action perubahan server |
| P-REG /participant/registration | Nomor, status, submitted date, decision timestamp, alasan yang layak, waitlist | Continue incomplete, cancel request jika eligible + confirm; rejected/cancelled show help; no arbitrary status edits |
| P-PROFILE /participant/profile | Nama/id/dept/email read-only or controlled, WA/field permitted, logout | Save only allowlisted; verified email change, sensitive correction workflow; validation & stale |
| P-TICKET /participant/ticket | Ticket wordmark/header, minimum identity, actual QR, ticket_no, attendance | Approved active only; reload own ticket; hidden QR if invalid/revoked; no token in URL; duplicate check-in state |
| P-TEAM /participant/team | Published team name/number, captain, roster names/depts | No private contact data, unpublished message; participant cannot create/invite/move members |
| P-SCHEDULE /participant/schedule | Next mission, chronological 4 sessions, time/zone, revision notice | View details; unavailable before publication; show timezone; current published version |
| P-MISSIONS /participant/missions | 4 mission cards, current outcome, score only finalized, total/progress, rules | Scheduled/in-progress/awaiting/completed/DNS/DQ text; no judge actions |
| P-RANK /participant/leaderboard | Team-specific highlight where eligible, safe leaderboard, completed counts | Follow publication policy; show unranked; refresh without layout shift |
| P-ANN /participant/announcements | Published announcements priority/sort and date, intended audience | Expand/read; empty explanation; no drafts or other audience |
| ADM-OV /admin | KPI + charts + action queue + readiness (see blueprint) | Scoped data; link to filtered lists; zero/empty/load error states |
| ADM-REG /admin/registrations | Search, status filter, dept, sort, pending/review/waitlist tabs, pagination, detail | Approve with eligibility confirmation; full → waitlist authoritative status; reject reason, promote FIFO, cancel/revoke; stale view refresh; stats consistent |
| ADM-PPL /admin/participants | Approved roster, filtered participant list, attendance, team assignment, export scoped | Open detail and allowed correction; not same as pending queue; no raw secrets |
| ADM-TEAM /admin/teams | Eligible count, team_min/max, assignment method, Generate Draft, preview, warnings, roster | Preview before persist; move/swap/captain; publish and lock separate; exact coverage, no stale publish; locked read-only ordinary edits |
| ADM-MISSION /admin/missions | Four missions, zone, duration, rubric list/editor, score max, lock status | Define/edit within baseline, validate sums; prevent edit after relevant lock; one clear action Save |
| ADM-SCHED /admin/schedules | Session calendar/list, batch, round, zone, capacity, team and judge assignment, warnings | Generate rotation preview, change, validate, publish with completeness; overlapping teams/judges/zone rejected, no fictitious schedule |
| ADM-ATT /admin/check-in | Counts by status, attendance list, search, time/method, exception panel | Open authorized scanner, privileged correction reason, correct timestamp tracking, no count duplication |
| ADM-SCORE /admin/scoring | Per mission/team grid, assigned judge, outcome, score state, details and revision | Monitor, reopen/reassign authorized with reason, DNS/DQ guard; no impersonation of scorer, no blind edit total |
| ADM-RANK /admin/leaderboard | Provisional preview, completeness summary, eligibility, rank details, revision state | Validate readiness, publish final snapshot, confirmation, reopen with reason, stale snapshot behavior; missing outcome blocks final |
| ADM-REPORT /admin/reports | Report type, filters, field scope, row counts, format | Preview metadata, CSV/XLSX download from server, audit; correct escape, no raw QR, not generic full DB export |
| ADM-ANN /admin/announcements | Draft/published list, audience, content, preview | Create/save draft, publish explicitly, allowed revision; no automatic notification promise |
| ADM-SET /admin/event-settings | Basic event, registration windows, cutoff, capacity/team size, timezone, competition rules, brand/content | Save config, publish lifecycle/close/archive confirm; constraints against current data; no demo date in production |
| ADM-STAFF /admin/staff | Role/scope, invite states, active/disabled, judge assignment references | Invite/resend/disable within permission; no self-elevation; invite failure retry, expired states |
| ADM-AUDIT /admin/audit | Timestamp, actor reference, role, action, object safe-ref, reason, filter | Read-only, authorized scope; no secrets/PII dump; pagination/download only if approved |
| STAFF-SCAN /staff/check-in | Current event/gate, scan viewfinder, manual lookup, minimum identity, result card | Request camera, scan or exact manual reference, confirm first attendance, duplicate/invalid states, next scan reset, fallback procedure |
| STAFF-HIST /staff/history | Limited attendance history, timestamp/method/status | Refresh/pagination; no unrelated participant list or correction authority |
| J-HOME /judge | Assigned sessions, time/zone/mission, team counts, task status | Filter assigned only, open session, no other scores; empty if not assigned |
| J-SESSION /judge/sessions/[id] | Mission/zone, rubric context, team list, outcome/eligibility | Select assigned team, start/finish per rules, blocked if not eligible; no arbitrary DNS/DQ |
| J-SCORE /judge/scores/[id] | Team, mission criteria/max, version, draft sum, final summary | Partial save, validate complete, finalize confirm; read-only final, reopened reason; Brain Blitz input correct count only |
| J-HIST /judge/history | Own submitted scores and revisions, team/mission/time | View read-only detail, latest state, assigned only; no hidden reopen |
| LIVE /display/[slug] (P1) | Large standings, next mission, announcements, winner status | Read-only 16:9, no full PII; optional later with separate approval; no fake live data |
| SYS-403/404/500 | Short human message, safe navigation and request reference when relevant | No private existence leakage; retry or home; recover session, show offline warning correctly |

### D.7 Components contract

- Button variants: primary (teal), campaign (red with shadow), secondary outline, tertiary text, danger explicit. Icon + short actionable label; no unnecessary "klik di sini". Loading keeps size and action text changed to verb ("Menyimpan…"), disable double submit while in-flight, then restore. Avoid disabled-only explanation: give reason nearby and allow keyboard access to help.
- Inputs: visible label, helper text optional, required indicator + textual convention, error link via aria-describedby; password reveal; select department from valid options; search with clear/reset; dates formatted localized and timezone context; employee ID/phone as string, not numeric math. On blur only validate entered fields, show empty required errors on submit, focus error summary with field links. Do not clear data on failure except secret as needed. Confirm destructive state transition with affected status/data, explicit reason, cancel default safe.
- StatusBadge maps technical state to readable text plus icon, not color-only. DRAFT "Draf", PENDING "Menunggu review", WAITLISTED "Daftar tunggu", APPROVED "Disetujui", REJECTED "Ditolak", CANCELLED "Dibatalkan", ACTIVE "Tiket aktif", REVOKED "Tiket dicabut", PRESENT "Hadir", VOID "Dikoreksi", SCHEDULED "Terjadwal", IN_PROGRESS "Berlangsung", AWAITING_SCORE "Menunggu nilai", COMPLETED "Selesai", DNS "Tidak mengikuti", DQ "Diskualifikasi", FINALIZED "Nilai resmi", REOPENED "Dibuka ulang", PROVISIONAL "Sementara", FINAL "Final", REVISION_PENDING "Dalam peninjauan". Use context for shared labels; no mapping from colors to state.
- Dialog/Drawer: title names operation, impact, values and reason; Cancel and explicit action; focus trapped while open, escape, return focus; no irreversible action on closing or clicking outside.
- Tables: semantic headers, visible sorting direction/aria-sort, server pagination/default 20–25 rows proposed, none/lower count meaningful, horizontal scroll only container, sticky headers where useful, do not fake server counts. "Tinjau" accessible label includes row context. Use masked fields in table when full details unnecessary; authorized details when needed.
- Forms wizard: stepper labelled current step and total, back retains permitted local state; no arbitrary skip verification or consent. Browser back is predictable; reload resume only authoritative state.
- Ticket: reusable QR card with name, ticket no, team published state and attendance; no QR when inactive. Credential owner-scoped request, no persistence in logs/localStorage/URL, no external QR image service.
- MissionCard: artwork, mission name, duration/zone, outcome and max/official score where permitted. Progress derived from completed outcomes, not fake animation.
- ScheduleList: chronological with timezone, status, next session, no overlapping layout; revisi banner when authoritative schedule changed. Team and judge views share terminology.
- ScoreInput: label/max, integer input + error, live total estimate; not controlled by user-supplied total; finalize only complete/eligible. Zero distinct from blank.
- LeaderboardTable: columns rank, team, official total, missions completed/4, status; no forced rank for unranked; show shared 1,1,3, total tie-break on Mind Maze; highlight own team unobtrusively; displayed sort not change official rank. No PII.
- EmptyState: short cause and next action only, retry when relevant, contextual illustration optional public/participant but simple admin. Skeleton match final layout and only while actual loading; no infinite shimmer on reduced-motion. Inline error for blocked action, toast for supplementary success; persistent state must exist in page rather than toast only. Success announce via live region as appropriate, not duplicate.
- Chart: bar timeline registrations & readiness progress; table equivalent; target ratio denominator explicit. Grid visual quiet, contrast labels, no chart if only decorative.
- Navigation: breadcrumb in admin nested pages if needed, active state in sidebar, phone bottom nav labels, reliable back, no hidden focus, route-level title.

### D.8 Motion storyboard & rules

| Interaction | Default decision | Reduced motion / fallback |
|---|---|---|
| Hero first page | Landscape opacity + translate/scale settle 1.2–1.45 s, title letters stagger 60–75 ms / ~700 ms; final position and readable semantic H1 available immediately | Render final hero with no transform or stagger |
| Tagline / CTA | Reveal after title starts, ~300–450 ms; CTA is interactive on initial render | Static |
| Scroll sections | Fade up 12–20px over 350–500 ms once near viewport; sequential card reveal 60ms stagger, no content visibility dependence | All content immediately visible |
| Artwork hover | Small translate -3 px or image subtle scale ≤1.025 over 200–240ms; same interaction accessible focus | Outline/instant state |
| Button press | 150–200 ms color/transform; campaign shadow shifts 1–2 px | Color/focus only |
| Page/navigation | 160–240 ms fade/translate ≤8px, keep layout stable and focus route heading when appropriate | No route animation, instant state |
| Modal / drawer | 200–240 ms opacity/translate, exit 150–180 ms, no bounce on destructive actions | Instant open/close |
| Validation state | Inline error appears under field immediately, no shake | Same |
| Status, progress & numbers | Smooth incremental progress/number only when authoritative updates, 200–350 ms; stable dimensions | Actual value instant |
| Scanner | Viewfinder static guides, one visible feedback state; no strobe/flashes | Same |
| Judge finalize | Brief success state and locked view; no celebration confetti obstructing next action | Same |
| Optional 8s campaign art study | If asset exists and approved, use poster still by default, optional muted motion layer, pause offscreen, no auto audio, video not replacement for UI | Still poster |

Mise-en-scène motion: optional slow parallax layers of mountain, foreground foliage, clouds, flag; only in public campaign, capped movement 10–20px, no scroll-jacking, respect visibility/prefers-reduced-motion and mobile perf. Animate transform/opacity rather than layout width/height. Do not lock scroll or wait for intro before registration. Use CSS/Tailwind transitions for common UI; animation library only if architecture/versions justify and user approves. Continuously animating background prohibited in admin/check-in/judge.

### D.9 Artwork guidance (self-contained commissioning brief)

Gambar diperlukan untuk mencapai look V3 yang khas, tetapi satu PRD Markdown tidak menyertakan file binary. Jika asset asli telah ada di repo, review hak penggunaan dan kualitasnya lalu gunakan. Jika belum ada, rencana pembuatan aset menjadi phase desain bersama user; gunakan data/placeholder aman sampai disahkan. Brief berikut tidak memerlukan screenshot eksternal.

| Asset | Composition, production brief | Format target (usulan) |
|---|---|---|
| Hero expedition | Wide editorial travel poster Indonesia, cream parchment sky, teal/dark green mountain ridges and rice terraces at bottom, two adults framing sides in red/teal adventure outfits looking toward route, small warm sun and red flag, clean space center/top for real wordmark and CTA; print-like grain subtle, no text baked, no sponsor | 16:9 or 2:1 landscape, separate foreground/midground if parallax, optimized WebP/AVIF; mobile crop safe |
| Mind Maze | Map, compass, folded secret notes, puzzle pieces framed in warm/teal scene; clear focal object, no random illegible letters | 4:3, consistent 4-tile art direction |
| Build Lab | Wooden blocks, hands collaboratively building a stable tower, warm cream and teal workshop cues | 4:3 |
| Brain Blitz | Quiz bell and question cards, energetic yellow/teal/red accent, teamwork cue | 4:3 |
| Strategy Room | Chess/strategy pieces, resource tokens and planning map on table, intentional warm red accents | 4:3 |
| Logo / wordmark | Original mountain/sun symbol + bold UNITERA wordmark; legible at 24px nav and at large hero; approval trademark/sign-off | Vector/source asset if designer provides; PNG fallback; accessible text |
| Background | Lightweight contour lines or texture, subtle contrast, no interfering with form labels | CSS or optimized texture; decorative alt empty |

Use appropriate original/owned assets or licensed resources; avoid imitating proprietary site or branding. Prefer curated, contextually accurate visual art instead of AI-looking random icons/photos; request user review before final. No generated picture of specific real event claiming it happened. For real photos later, verify consent/use rights. Reserve image space/aspect ratio; lazy-load below fold; optimized sizes per viewport, do not import 15 MB HTML prototype as production page.

### D.10 Quality gates design (per layar)

1. H1/primary action meaningful for authorized state; title, labels, images, units, status remain understandable without motion. No decorative badges redundantly restating visible information.
2. Test keyboard Tab/Shift Tab, Enter/Space, Escape, drawer/modal focus, form error summary. Screen reader accessible names, input errors, landmarks, status announcements. No drag-only actions or hover-only content.
3. Contrast normal text ≥4.5:1, large text ≥3:1, required non-text control/focus boundary ≥3:1 where applicable. Test semantically colored statuses with text labels. Test browser zoom 200%, long Indonesian names and error messages, narrow windows and safe area.
4. Check mobile common paths: register/verify→pending, approved ticket display, team/schedule unavailable/published, staff scan manual fallback, judge complete/partial/incorrect score. Admin test table filter/pagination, confirmation/stale conflicts, generator conflict and publish guard.
5. No page overflow; body typography 16, accessible tables and touch targets; avoid layout shift after data or image load. User can complete tasks with reduced-motion; no forced hero intro.
6. Check real rendered design with 375, 768, 1024, 1440, 1920 widths; record screenshots of public home, register, participant dashboard+ticket, admin overview+queue+teams, scanner, judge form. This is future acceptance evidence, not a claim of existing production UI.
7. Review all design changes with owner before locking visuals. Current PRD contains detailed visual spec, no actual new prototype or final brand approval. Layout dimensions and semantic extension token proposals may be changed if reason and acceptance evidence documented.


<a id="peta"></a>

## 07 · Peta implementasi untuk pengembang

### 7.1 Arsitektur tujuan

Aplikasi yang direncanakan memakai satu repositori Next.js App Router dengan TypeScript strict. UI menggunakan Tailwind CSS dan komponen shadcn/ui yang disesuaikan dengan V3. Supabase Auth menangani identitas. PostgreSQL di Supabase menjadi sumber data resmi. Vercel merupakan target deployment produk. Versi paket, wilayah layanan, biaya dan kapasitas aktual belum dikunci. Prototipe V3 adalah referensi statis, bukan bukti production app.

`Halaman / komponen → Route Handler atau layanan server → validasi dan izin → RPC terbatas → transaksi PostgreSQL → hasil minimal untuk UI`

Server Component dapat memanggil layanan data server secara langsung. Route Handler dipakai untuk kontrak HTTP. Keduanya wajib melalui aturan domain yang sama. Integrasi autentikasi, isolasi data dan hak akses rinci dicatat di B.6. Dokumen ini merekam rancangan proyek per tanggal edisi. Pemeriksaan dokumentasi serta versi resmi wajib dilakukan sebelum memilih versi implementasi.

### 7.2 Dari kebutuhan sampai bukti

Semua jalur di bawah adalah **target implementasi**. Awalan API `/api/v1` disingkat. Untuk path lengkap, bentuk payload dan daftar respons gunakan B.8–B.9.

| ID | Pintu masuk dan operasi | Modul dan tabel utama | Bukti yang diharapkan |
|---|---|---|---|
| EVT, PUB | `/`, `/event/[slug]`, settings, transition | events, event_settings, departments | Draf privat, waktu benar, kuota bersumber dari database. |
| AUTH, REG | `/register`, callback, `POST /registrations` | Auth, profiles, registrations | Resume verifikasi, penolakan ID ganda dan submit di luar periode. |
| APR, ADM | `/admin/registrations`, review, promote, cancel | registrations, tickets, ticket_secrets, audit_logs | Sisa satu kursi aman pada dua approval serentak, tiket dicabut ketika batal. |
| PRT, TKT | `/participant/ticket`, `GET /me/ticket` | profiles, registrations, tickets | Tiket sendiri bisa dibuka ulang. Pengguna lain ditolak. |
| TEAM | `/admin/teams`, preview, generate, swap, publish, lock | teams, team_members, team_generation_runs | Cakupan tepat sekali, ketua valid, versi lama ditolak. |
| MIS, SCH | `/admin/missions`, `/admin/schedules` | missions, scoring_criteria, mission_sessions, team_schedules, judge_assignments | Seluruh pasangan tercakup. Tidak ada benturan waktu atau kelebihan kapasitas. |
| CHK | `/staff/check-in`, resolve, lookup, confirm, correct | tickets, ticket_secrets, check_ins | Dua konfirmasi tetap satu catatan, waktu pertama terjaga. |
| MIS, SCR | `/judge`, start, finish, score-draft, score-finalize | mission_outcomes, scores, score_details, score_revisions | Hanya penugasan berlaku, total dihitung ulang, revisi dapat ditelusuri. |
| LDB | `/event/[slug]/leaderboard`, results/publish dan reopen | result_publications, result_rows | Hasil belum lengkap ditolak, seri benar, revisi mempertahankan versi lama. |
| REP, ANC | `/admin/reports` dan `/admin/announcements` | Agregat terfilter, announcements, audit_logs | Data aman untuk audiens, jumlah ekspor cocok dengan filter. |
| STF, AUD, CLS | `/admin/staff`, `/admin/audit`, pengarsipan | global_roles, event_roles, staff_invitations, events | Hak istimewa terkontrol, keputusan bisa ditelusuri, arsip baca-saja. |

Dua tabel lintas fungsi, `idempotency_keys` dan `rate_limit_buckets`, mendukung pengulangan operasi dan pembatasan laju. B.5 berisi kamus 29 tabel rancangan. Diagram relasi logis berfokus pada entitas domain. Gunakan kamus dan migrasi tervalidasi untuk pengecekan kelengkapan.

### 7.3 Batas perubahan yang sering terlewat

| Jika berubah… | Periksa juga… |
|---|---|
| Nomor pekerja atau departemen | Normalisasi, unik per event, validasi kelayakan, distribusi tim dan riwayat. |
| Kuota | Jumlah approved, antrean, jumlah tim, kapasitas sesi dan petugas. Jangan turunkan di bawah jumlah yang sudah disetujui. |
| Periode pendaftaran | Server clock, penutupan manual, cutoff review, lock, konten publik dan tes di batas waktu. |
| Peserta batal atau akun dinonaktifkan | Hak login, tiket, slot, versi kumpulan, keanggotaan, ketua dan histori. Penonaktifan akun memerlukan penyelesaian admin. |
| Ukuran tim | Kelayakan pembagian, ambang hadir, jumlah sesi, kebutuhan juri dan penjelasan publik. |
| Rubrik | Kriteria, input khusus Brain Blitz, validasi, laporan, penguncian, contoh penilaian dan evaluasi ulang data uji. |
| Jadwal terbit | Tim yang terdampak, zona, juri, transisi, pengumuman revisi serta batas perubahan ketika sesi berjalan. |
| Skor dibuka ulang | Revisi, status outcome, klasemen sementara, publikasi final, laporan dan komunikasi koreksi. |
| Konten V3 | Teks, gambar, ukuran aset, kondisi layar sempit, kontras, keyboard dan opsi mengurangi gerakan. |

### 7.4 Perbedaan dokumen yang perlu dibereskan pada implementasi

- **Status akun.** A.6 menggunakan istilah verified. B.4 memisahkan bukti verifikasi Auth dan profil aktif. Periksa keduanya. Profil disabled tidak boleh lolos hanya karena email pernah diverifikasi.
- **Status hadir.** A.6 memakai bahasa pengguna. B.5 memakai rekaman `PRESENT` dan `VOID`. Turunkan tampilan belum hadir atau absen dari kondisi rekaman dan cutoff. Jangan membuat dua sumber hitungan.
- **Detail registrasi.** Gunakan placeholder bernama konsisten, misalnya `/events/{eventId}/registrations/{registrationId}`. Uji mismatch lintas event.
- **Versi perubahan.** Tabel API sering menyebut `version`, contoh request memakai `expectedVersion`. Sepakati nama sebelum generator tipe dan klien dibuat. Usulan request membawa `expectedVersion` dan response membawa `version`.
- **Kumpulan berubah.** Rancangan menyebut `CONFLICT_REGENERATE` dan `POOL_CHANGED`. Gunakan konvensi usulan `POOL_CHANGED` sebagai kode publik, lalu uji regenerasi dan pesan UI.
- **Penguncian vs hasil.** Kunci roster, publikasi jadwal, finalisasi nilai individual dan publikasi klasemen adalah empat keputusan independen. Catat aktor dan waktu masing-masing.
- **Cakupan katalog API.** B.9 memuat katalog kontrak, beberapa menggabungkan GET/POST. Rinci alur baca konfigurasi, pemeliharaan departemen, koreksi normalisasi identitas, undangan dan penanganan antrean pengecualian saat merancang fitur yang terkait.
- **Hak menilai.** Matriks A.4 memberi Super Admin cakupan luas. B.7 mewajibkan juri yang ditugaskan untuk penilaian biasa. Pastikan kewenangan darurat ditetapkan sebelum memberikan akses tulis lintas penugasan. Sementara itu, gunakan juri yang ditugaskan untuk penilaian.
- **Data publik.** O-11: tetapkan apakah peringkat sementara dibuka. Default usulan hanya jika diaktifkan panitia. Jangan bocorkan identitas anggota, kontak atau data internal pada tampilan publik.

<a id="codex"></a>


<a id="rilis"></a>

## 09 · Bukti pengujian dan keputusan sebelum rilis

### 9.1 Status bukti

Desain V3 sebelumnya memiliki bukti inspeksi visual dan simulasi logika demo. Demo tidak membuktikan autentikasi nyata, SMTP, kamera, konkurensi, RLS, persistence, performa atau readiness production. PRD ini tidak menguji atau memeriksa kode aplikasi lokal. Codex perlu menguji implementasi nyata dan melaporkan hasilnya. Daftar berikut adalah target acceptance, bukan tes yang diklaim sudah berjalan.

### 9.2 Contoh matriks tes integrasi untuk pengembang

| Uji | Persiapan dan aksi | Hasil wajib |
|---|---|---|
| T01 | Akun belum verified mencoba submit | Ditolak dan tidak ada registrasi. |
| T02 | Dua permintaan untuk akun atau ID pekerja ternormalisasi yang sama | Hanya satu pendaftaran dalam event tersebut. |
| T03 | Form dibuka saat open lalu dikirim setelah tutup | Server menolak berdasarkan waktu yang berlaku. |
| T04 | Dua admin melakukan approval dari 199/200 | Tepat 200 approved, satu kandidat masuk antrean, satu tiket baru. |
| T05 | Simulasikan gagal di tengah penerbitan tiket | Tidak ada approval parsial, retry valid tidak menduplikasi tiket. |
| T06 | Peserta B meminta tiket A atau petugas event lain mencoba mengonfirmasi | Akses ditolak, informasi privat tidak bocor. |
| T07 | Batalkan peserta approved, promosikan kandidat FIFO | QR lama dicabut, kapasitas konsisten dan draf terdampak diperiksa ulang. |
| T08 | Buat tim untuk 0, 6, 11, 17, 197 dan 200 orang | Sesuai tabel 3.1. Seed dan data identik memberi hasil yang dapat diulang. |
| T09 | Pindah ketua, ganti kumpulan lalu publish draf lama | Tidak ada tim berketua nonanggota, konflik versi memblokir publikasi. |
| T10 | Bentrok zona, juri, tim, kurang buffer atau kurang satu arena | Publish jadwal ditolak dengan referensi konflik yang dapat ditindaklanjuti. |
| T11 | Scan dan lookup manual mengonfirmasi tiket sama bersamaan | Satu kehadiran sah dan waktu pertama tetap. |
| T12 | Tiga anggota hadir lalu juri mencoba memulai | Tidak memenuhi syarat, admin punya jalur pencatatan keputusan. |
| T13 | Input nilai kurang lengkap, pecahan, melebihi bobot, atau 21 jawaban benar | Finalisasi ditolak. Nol sah dibedakan dari entri kosong. |
| T14 | Uji tim dari tabel 3.4 ditambah outcome yang belum selesai | Hasil final diblokir sampai lengkap. Setelah lengkap urutan 1, 1, 3, 4 dan satu tanpa peringkat. |
| T15 | Reopen setelah hasil diumumkan | Versi lama tersimpan, status dalam peninjauan, skor terkait keluar dari agregat aktif sampai sah kembali. |
| T16 | Ekspor memakai filter status, ID dengan nol awal, teks yang dapat dibaca sebagai formula | Baris cocok dengan sumber, teks tetap teks, token dan password tidak muncul. |
| T17 | Hak staf dicabut saat sesi masih aktif | Permintaan terproteksi berikutnya ditolak. |
| T18 | Event diarsipkan lalu operasi biasa dikirim ulang | Arsip tetap baca-saja dan laporan tetap tunduk izin. |

### 9.3 Siapa memutuskan apa

| Pemilik keputusan usulan | Keputusan yang perlu dicatat | Paling lambat |
|---|---|---|
| Pemilik produk dan desain | Arah V3, identitas final, sponsor, copy, kelanjutan studi gerak | Sebelum mengunci komponen publik |
| Lead teknis | Versi dependensi, skema, konvensi API, bukti izin, penanganan konflik | Sebelum fitur terkait |
| HR dan penyelenggara | Sumber data karyawan, format nomor, syarat kelayakan, alur keberatan | Sebelum membuka registrasi nyata |
| Admin acara | Kuota, cutoff, waktu pembatalan, prioritas antrean dan prosedur penggantian | Sebelum menerbitkan aturan |
| Koordinator arena | Kapasitas fisik, jumlah alat dan juri, giliran, kriteria terukur, kondisi tim tidak lengkap | Sebelum menetapkan jadwal dan briefing |
| Penanggung jawab kompetisi | Keterlambatan, pelanggaran, DNS/DQ, batas revisi dan hadiah ketika seri | Sebelum mengumumkan peraturan |
| Pemilik data | Persetujuan, periode akses, retensi, penghapusan, penerima laporan | Sebelum menerima data nyata |
| Penanggung jawab infrastruktur | Domain, SMTP, kapasitas, anggaran, pemantauan, target pemulihan dan latihan restore | Sebelum izin produksi |
| Panitia dan QA | Berita acara UAT, temuan kritis, latihan lapangan, rencana cadangan dan persetujuan rilis | Sebelum peluncuran |

### 9.4 Checklist keputusan peluncuran

- [ ] Kebijakan dan konfigurasi event disahkan, termasuk zona waktu dan penanggung jawab setiap eskalasi.
- [ ] Seluruh P0 lulus UAT, kesalahan kritis dan berisiko tinggi sudah ditutup atau ditangani sebelum rilis.
- [ ] Skenario pendaftaran, tiket, lock tim, kapasitas, akses, rotasi, kehadiran, skor, publikasi dan ekspor diuji dari ujung ke ujung.
- [ ] Email verifikasi, reset, undangan, batas pengiriman dan domain diuji di lingkungan yang sesuai.
- [ ] Perangkat gerbang dan juri diuji di venue, termasuk penolakan izin kamera dan kehilangan koneksi.
- [ ] Pengujian beban dan latensi memiliki hasil terukur. Target awal p95 untuk operasi baca utama dan konfirmasi check-in adalah maksimal dua detik pada kondisi uji B.11.
- [ ] Cadangan dapat dipulihkan ke lingkungan terisolasi. Usulan RPO 15 menit dan RTO 60 menit sudah divalidasi atau diganti dengan target yang disahkan.
- [ ] Rollback aplikasi beserta kompatibilitas skema, pemantauan dan kontak insiden tersedia.
- [ ] Seluruh data contoh, pemilih role bebas, QR ilustrasi dan statistik fiktif dipisahkan dari build produksi.
- [ ] Pemilik acara dan penanggung jawab teknis memberikan persetujuan operasional.

Kotak di atas sengaja belum dicentang karena bukti produksi belum tersedia. Lihat A.11–A.15 dan B.11–B.14 untuk target, metode uji dan risiko lengkap.

<a id="sumber"></a>

<a id="planning"></a>
## E. Handoff Codex, decision gates dan penyusunan phase bersama owner

### E.1 Current state & prinsip kerja

Snapshot terakhir yang **dilaporkan** dari VS Code: folder `D:\\Unitera`, Git diinisialisasi branch main, dokumentasi awal tersedia. Laporan lama menulis Node v22.16.0, npm.cmd 10.9.2, Git 2.49.0.windows.1; periksa ulang, bukan asumsi kondisi sekarang. Prototipe V3 merupakan demo visual HTML dengan data simulasi, bukan production application. Tidak ada source code aplikasi diperiksa dalam pembuatan PRD ini.

PRD ini menyatukan panduan induk asli dan arsitektur sebelumnya dalam satu file, menambahkan spesifikasi visual self-contained. Roadmap/penomoran milestone historis sengaja tidak diikat. Jangan membuat phase lengkap tanpa berkolaborasi dengan owner; boleh mengusulkan beberapa opsi yang memiliki trade-off.

### E.2 Decision register yang perlu dikelola

Tabel berikut bukan blocker untuk membaca PRD atau mengusulkan phase. Gate setiap keputusan harus diselesaikan sebelum pekerjaan yang bergantung padanya. Jangan menandai sudah disetujui hanya karena tertulis sebagai baseline. Rekomendasi produk ini mempertahankan original baseline; keputusan baru perlu persetujuan eksplisit.

| ID | Baseline/rekomendasi | Yang harus disahkan | Gate |
|---|---|---|---|
| O-01 | UNITERA internal team-building, empat misi; tagline dan storyline V3 | Nama penyelenggara, tanggal, venue, sponsor, kebijakan/copy resmi | Review content sebelum public production |
| O-02 | V3 poster expedition, teal-cream-red-yellow, Space Grotesk/Inter; detail D usulan | Persetujuan brand/komposisi, assets final, motion sample, review layar | Sebelum design system locked |
| O-03 | Nama, employee ID text, dept, WA, verified email, consent; area/preferensi opsional | Format ID/WA, master dept, eligibility roster, terms | Sebelum skema/form production |
| O-04 | Kuota 200 configurable, manual review, FIFO promotion timestamp+ID | Prioritas antara approval baru dan antrean lama (usulan: saat queue ada, promosi kandidat layak tertua terlebih dahulu), cutoff, cancellation, appeal | Sebelum approve/promotion DB implementation |
| O-05 | Supabase Auth email/password, verified identity, staff invite | Email domain/allowed users, SMTP, role provisioning, deaktivasi/correction workflow | Sebelum auth feature & production delivery |
| O-06 | Approved→active QR, one ticket, scanner lookup+confirm; manual fallback | Check-in window, expiry/reissue/reset, verification SOP dan exception/void | Sebelum schema dan scanner production |
| O-07 | Balanced/random seeded, 4–5 peserta/tim, min 4 present, manual adjustment | Fairness preferences, penggantian, captain, tim tidak layak, lock exception | Sebelum team engine schema/UI |
| O-08 | Empat arena, contoh 20+5 menit, 2 batch × 20 tim | Venue, kapasitas tiap arena, peralatan, jadwal aktual, jumlah juri | Sebelum jadwal publish |
| O-09 | Rubrik A.8 (100 per arena) | Konversi waktu/tinggi/stabilitas, 20 soal/kunci setara, definisi subjektif dan SOP keselamatan | Sebelum seed rubric dan kompetisi |
| O-10 | Assigned judge only, admin reopen/reassign/exception audit | Hak koreksi darurat, alur dispute, policy reopen setelah final | Sebelum scoring implementation |
| O-11 | Tie total → Mind Maze → shared rank; DNS/DQ unranked | Hadiah seri dan siapa bisa melihat provisional; usulan default public provisional tidak aktif tanpa publish/visibility setting | Sebelum leaderboard publication |
| O-12 | Data minimum, scoped export, redacted log | Retensi/akses/hapus data, consent wording, laporan & periode akses | Sebelum data asli masuk |
| O-13 | Target beban staging B.11, p95 ≤2s proposed | Concurrent users/perangkat, jaringan venue, target biaya dan performance budget | Sebelum load rehearsal & production |
| O-14 | Vercel, Supabase, staging separate, backup/restore rehearsal | Domain, biaya, region, SMTP, backup schedule, target RPO/RTO dan incident owner | Sebelum deployment production |
| O-15 | Next.js App Router TypeScript/Supabase + stack pokok disepakati | Package/runtime versions, package manager/lockfile, QR libs, kompatibilitas SDK dan hosting | Sebelum instalasi |

### E.3 Konvensi untuk menyelesaikan konflik terdokumentasi

- User-facing status attendance CHECKED_IN/ABSENT diturunkan dari satu rekaman PRESENT/VOID dan cutoff; jangan menyimpan dua sumber hitung.
- Account verified dari Auth dan ACTIVE dari profil adalah dua predicate. Disabled role/account gagal meski session lama masih ada.
- Status score DRAFT, FINALIZED, REOPENED; final result PROVISIONAL, FINAL, REVISION_PENDING. Reopen official score invalidates current final result explicitly bila terkait; histori append-only.
- Gunakan request field `expectedVersion` dan response `version` sebagai konvensi yang diusulkan; mapping ke kolom SQL `version`. Gunakan kode konflik publik `POOL_CHANGED` untuk draft pool stale; alias internal perlu mapping.
- Semua path event/resource memakai parameter bernama jelas, misalnya `/events/{eventId}/registrations/{registrationId}`, bukan dua placeholder `{id}` tak terbedakan. Katalog B.9 adalah kontrak draft; refine berdasarkan slice sebelum coding.
- Pembagian akses: admin/superadmin memiliki hak pengawasan/koreksi dan reasignment. Penilaian biasa hanya assigned judge. Hak darurat superadmin tidak boleh otomatis menjadi bypass assignment.
- Klasemen provisional computed from finalized scores but public visibility gated; default rekomendasi belum published sampai admin memilih. Saat revision pending tampilkan status review dan jangan menampilkan snapshot lama sebagai final terkini.
- Aset prototype, angka demo, role picker dan QR ilustrasi bukan logic production.
- Event state, approval cutoffs, publish, lock, eligibility, score official, result state adalah kontrol terpisah. Tidak boleh menambah hidden status atau shortcut tanpa review.

### E.4 Dependency graph untuk merancang phase (bukan milestone yang dikunci)

```mermaid
flowchart TD
  C[Review PRD + repo + decisions] --> D[Design review + UI system]
  C --> F[Environment and app foundation]
  F --> S[DB schema, constraints, permissions]
  S --> A[Auth, verified identity, role scope]
  D --> V[Public event + registration UI]
  A --> V
  S --> V
  V --> Q[Admin review, waitlist, atomic approval+ticket]
  Q --> P[Participant ticket and status]
  Q --> T[Team draft, publish and lock]
  T --> H[Published schedule + judges]
  P --> K[QR resolve/check-in]
  H --> J[Mission assignments + scoring]
  K --> J
  J --> L[Provisional/final leaderboard]
  L --> R[Reports, closure, UAT]
  R --> W[Production readiness and release]
```

Ini hanya hubungan dependensi. Codex dan owner boleh menggabungkan beberapa node menjadi satu phase, memecah vertical slice atau memparallelkan pekerjaan yang independen. Auth/authorization, transactions, data validation, audit, accessibility dan test **dibangun bersama fitur yang membutuhkannya**, bukan ditunda sampai phase akhir. Jangan membuat QR aktif sebelum approval/ticket transaction atau tampilan tim dummy dianggap fitur selesai.

### E.5 Template phase proposal untuk Codex

Untuk setiap phase yang diusulkan, isi:

| Field | Isi yang wajib |
|---|---|
| Phase ID/nama | Dipilih setelah diskusi, satu outcome yang jelas |
| Goal & visible demo | Kemampuan pengguna atau fondasi yang bisa diverifikasi di akhir |
| Requirement IDs | Rujukan A.7, D.6, ADR/B, open decisions |
| In scope / out of scope | Batas eksplisit; tidak otomatis mengerjakan P1/P2 |
| Dependencies | Phase sebelumnya, data, auth/izin, design, keputusan owner |
| Files/modules | Berdasarkan audit repo aktual atau usulan jika belum ada; tidak mengarang path yang sudah terimplementasi |
| Delivery breakdown | Task kecil dengan outcome, sequence, risk dan estimasi relatif jika diminta |
| Acceptance criteria | Success, failure, stale, edge cases dan role access |
| Tests & evidence | Unit/DB/RLS/API/E2E/UI manual yang relevan; cara menjalankan dan bukti |
| Approval/stop point | Keputusan owner sebelum implementasi dan review akhir |
| Rollback | Cara menjaga pekerjaan lokal dan membatalkan perubahan dengan aman; jangan reset paksa |

Setelah owner memilih phase, Codex menyiapkan rencana task scoped. Jangan langsung implement semua phase. Periksa coding standards, repo changes, package lockfile dan dependency sebelum mengedit.

### E.6 Definition of done

- Mapped requirement IDs dan UI states; lint/typecheck/build/test sesuai slice lulus atau blocker dijelaskan.
- Server/DB authorization terhadap direct RPC dan cross-account/event, transaksi/constraint/race dan retry diuji saat relevan. Tidak cukup screenshot atau mock saja untuk menyatakan backend berfungsi.
- Visual sesuai D (atau revisi disetujui), mobile/tablet/desktop dan reduced motion diuji; no unexpected clipping, loading/error/empty states.
- No hardcoded demo values on production path; no secret/PII in repo/log/analytics; data uji sintetis; no scope creep.
- Review diff, run instructions, evidence, unresolved risks, progress/decision notes. Commit hanya dengan arahan owner; tidak push/deploy tanpa izin. Tidak mengklaim test yang belum dijalankan lulus.
- Final production sign-off terpisah: A.16 gate, 09 checklist, B.11/B.12, data dan operational readiness.

### E.7 Prompt pertama — setelah PRD dimasukkan ke repository

Salin prompt ini ke Codex Extension VS Code. Sesuaikan filename jika owner menyimpan file PRD dengan nama lain.

```text
Bertindak sebagai Senior Software Architect, Product-minded Full-Stack Engineer,
dan Technical Lead untuk UNITERA. Dokumen UNITERA-PRD-COMPLETE.md adalah
single source of truth product specification yang saya berikan. Baca seluruh
dokumen secara sistematis, termasuk A (produk), B (teknis), C/D (UI/UX),
07 (traceability), 09 (QA) dan E (decision gates). Jangan hanya membaca ringkasan.

Audit repository yang sedang terbuka dan existing AGENTS.md/README secara
read-only untuk menemukan status nyata, toolchain, stack, dan perbedaan dengan
PRD. Jangan menebak kode yang belum ada. Jangan mengubah keputusan tanpa saya.

Saya ingin menyusun development phases BERSAMA kamu. Pertama, berikan:
1. Pemahaman produk, aktor, flow, rules, game dan scope P0/P1/P2.
2. Pemahaman desain V3: layout tiap role, tokens, typography, motion,
   states, dan aset yang perlu review.
3. Audit current workspace dan gap terhadap PRD dengan referensi requirement.
4. Dependensi lintas feature, risiko penting, dan keputusan terbuka yang perlu
   kita bahas dulu; pisahkan requirements confirmed, baseline, usulan dan open.
5. Rekomendasi beberapa phase/slice yang logis berdasarkan kondisi aktual,
   dengan template E.5. Jelaskan alasan urutan, deliverables, tests dan
   acceptance criteria. Berikan opsi jika trade-off penting.
6. Ajukan pertanyaan singkat untuk memilih atau merevisi phase pertama
   bersama saya. Tunggu persetujuan saya sebelum mendefinisikan phase final.

JANGAN mulai coding, scaffold, install dependencies, edit atau membuat file,
migrasi database, commit/push, deploy, atau mengerjakan phase secara otomatis.
Jangan membuat PRD tandingan dari asumsi. Gunakan bahasa Indonesia.
Setelah saya approve phase, buat implementation plan phase itu saja; setelah
plan saya approve baru eksekusi task terarah dan verifikasi. Jika PRD tidak
ditemukan, STOP dan laporkan.
```

### E.8 Sumber kelengkapan dan validasi dokumen

PRD edisi 2.0 disusun dari panduan induk UNITERA v1.1 yang dipulihkan dari paket asli (substansi PRD v1.0, architecture v1.0, mockup/panduan V3), plus review dokumentasi M0.2 yang dilaporkan. Bagian D memperluas arah visual yang sudah ada dengan blueprint tekstual, semantic design tokens, screen-by-screen dan motion guidance. Prinsip usability diperiksa terhadap panduan UI/UX Pro Max; rekomendasi umum yang berlawanan dengan identitas V3 tidak mengganti brand yang sudah dipilih. Roadmap lama dan instruksi yang bergantung pada beberapa file diganti oleh bagian E. Tidak ada kode, test production, screenshot baru, integrasi atau visual approval yang dilakukan dalam edisi ini. Referensi vendor adalah panduan verifikasi saat implementasi, bukan prasyarat membaca PRD. Nilai default dan proposal operasional tetap menunggu pemilik proyek/penyelenggara.


<a id="glosarium"></a>
## Glosarium

| Istilah | Makna di UNITERA |
|---|---|
| Akun | Identitas login yang dapat ada sebelum pendaftaran event. |
| Registration atau application | Permohonan seseorang untuk mengikuti satu event. |
| Approved | Permohonan diterima dan memakai satu slot kuota. |
| Eligible | Memenuhi syarat pada tahap tertentu. Kelayakan masuk draf tim berbeda dari kelayakan hadir untuk bermain. |
| FIFO | Kandidat yang lebih dahulu masuk daftar tunggu dipertimbangkan lebih dahulu di antara yang layak. |
| Cutoff | Batas terakhir suatu tindakan, misalnya promosi kandidat atau konfirmasi kehadiran. |
| Publish | Membuat versi data terlihat oleh pengguna yang berhak. |
| Lock | Menghentikan perubahan rutin pada data yang sudah ditetapkan. |
| Batch, grup dan ronde | Gelombang tim, kelompok tim yang bergerak bersama, dan satu interval kompetisi. |
| Session | Reservasi satu misi pada zona dan jam tertentu. Dapat menampung lebih dari satu tim sesuai kapasitas. |
| Outcome | Keadaan pelaksanaan satu misi oleh satu tim. |
| DNS, DQ | Tidak mengikuti misi dan diskualifikasi. Keduanya dibedakan dari nilai numerik. |
| Provisional, final | Rekap yang masih dapat berubah dan hasil resmi yang sudah diterbitkan. |
| Snapshot | Salinan hasil pada versi penerbitan tertentu untuk konsistensi publikasi dan audit. |
| BFF, DAL | Antarmuka server untuk kebutuhan frontend dan lapisan yang mengatur akses ke data. |
| DTO | Struktur data minimum yang boleh diterima layar atau pemanggil tertentu. |
| RPC, RLS | Pemanggilan operasi database yang terkendali dan kebijakan akses pada tingkat baris. |
| PK, FK, UQ | Kunci utama, referensi ke data lain dan pembatas keunikan. |
| Idempotensi | Permintaan perubahan yang sama dapat dikirim ulang tanpa menggandakan efeknya. |
| Optimistic concurrency | Setiap penyuntingan menyertakan versi yang dibaca sehingga perubahan lama dapat ditolak. |
| PII | Informasi yang dapat mengidentifikasi individu, seperti email dan nomor pekerja. |
| UAT | Uji penerimaan oleh pengguna yang menjalankan alur sebenarnya. |
| p95 | Waktu respons yang mencakup 95% pengamatan di bawah atau sama dengan nilai tersebut. |
| RPO, RTO | Batas kehilangan data yang dapat ditoleransi dalam satuan waktu dan waktu pemulihan layanan yang ditargetkan. |

---

**End of PRD.** Dokumen ini menjadi baseline review, bukan pernyataan implementasi selesai. Phase plan dibentuk bersama owner pada sesi Codex.
