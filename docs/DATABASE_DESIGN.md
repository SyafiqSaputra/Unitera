# UNITERA — Database Design

**Status** — Agenda desain M2. PostgreSQL dan Supabase telah ditetapkan. Kandidat di bawah mendeskripsikan data yang perlu dimodelkan. Nama tabel, field, tipe, foreign key, indeks, constraint, kebijakan RLS, dan strategi migrasi akan diputuskan di M2.

## Kandidat area data

| Area | Informasi atau perilaku yang perlu dimodelkan | Kebutuhan terkait |
| --- | --- | --- |
| Acara dan jadwal | Informasi publik, publikasi, jadwal, dan rotasi misi. | REQ-01, REQ-05, REQ-07 |
| Registrasi dan profil peserta | Registrasi individu, hasil review admin, daftar tunggu, dan hubungan peserta dengan identitas autentikasi. | REQ-02 hingga REQ-04 |
| Tim dan keanggotaan | Tim lintas departemen dan keterkaitan anggota dengan acara dan tim. | REQ-05 |
| QR pass dan check-in | Referensi pass pribadi, bukti check-in, dan informasi yang diperlukan untuk menilai kelayakan. Bentuk penyimpanan menunggu aturan QR. | REQ-04, REQ-06 |
| Misi, penugasan juri, dan skor | Empat misi, batas poin, penugasan penilaian, serta skor draf dan final. | REQ-07, REQ-08 |
| Leaderboard, pelaporan, dan audit | Hasil dari skor final yang memenuhi syarat serta data yang mendukung laporan, arsip, dan audit. Bentuk penyimpanan atau hasil turunan diputuskan saat desain. | REQ-09, REQ-10 |

Lihat [Requirements](REQUIREMENTS.md) untuk definisi REQ-01–REQ-10 dan [Architecture](ARCHITECTURE.md) untuk konteks akses server dan database.

## Keluaran desain M2

1. Definisikan model data, relasi, constraint, dan aturan hidup data setelah detail yang memengaruhi skema disepakati. Uji bahwa constraint dan transaksi menjaga integritas registrasi, check-in, dan skor saat aksi dicoba ulang atau berlangsung bersamaan.
2. Rancang matriks akses untuk informasi publik, data peserta, operasi admin, penugasan juri, dan tampilan hasil. Turunkan kebijakan RLS dan skenario pengujian dari kewenangan yang disetujui. Periksa akses di luar cakupan peran dan sesi.
3. Siapkan migrasi, data uji sintetis, serta cara memverifikasi batas akses dan aturan integritas pada lingkungan pengembangan.
4. Tetapkan kebijakan penyimpanan data identitas, log, ekspor, dan arsip setelah kebutuhan privasi dan retensi disetujui.

[Decisions](DECISIONS.md) mencatat input yang dapat memengaruhi skema dan RLS, terutama O-03 hingga O-12. Jika keputusan bervariasi antarfitur, review desain bagian tersebut sebelum membuat migrasi atau kebijakan akses yang bergantung padanya.
