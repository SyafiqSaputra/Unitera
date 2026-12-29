# UNITERA — Architecture

**Status** — Stack satu aplikasi Next.js adalah keputusan baseline. Pembagian tanggung jawab berikut merupakan usulan desain untuk diperdalam mulai M2. Lihat [Decisions](DECISIONS.md) untuk status keputusan.

## Susunan aplikasi yang diusulkan

```text
Browser
  → route dan komponen Next.js
  → validasi serta otorisasi server
  → layanan domain
  → Supabase dan PostgreSQL
```

| Lapisan | Tanggung jawab yang diusulkan |
| --- | --- |
| Route dan komponen Next.js | Menyajikan informasi acara serta pengalaman peserta, admin, juri, dan tampilan langsung sesuai akses masing-masing. |
| Batas server | Memvalidasi input dengan Zod dan memeriksa sesi, peran, akses terhadap aksi atau data, serta kelayakan check-in. |
| Layanan domain | Menangani aturan operasi agar alur seperti persetujuan, check-in, finalisasi skor, dan pembaruan leaderboard menggunakan aturan yang konsisten. |
| Supabase dan PostgreSQL | Menyediakan database, autentikasi, dan penyimpanan. Constraint, transaksi, dan RLS menjaga integritas serta pembatasan akses sesuai desain M2. |

Kandidat domain mencakup acara, registrasi, profil peserta, tim, check-in, misi, penilaian, leaderboard, dan audit. Rute aktual dan cara pembaruan tampilan langsung masih merupakan bagian desain. Aksi pengguna dirinci di [User Flow](USER_FLOW.md).

## Prinsip arsitektur dan keamanan

- Terapkan pemeriksaan otorisasi di server dan database. Akses antarmuka mengikuti hasil pemeriksaan tersebut.
- Tempatkan kredensial *service role* hanya di lingkungan server. Saat jalur server memakai kredensial istimewa, otorisasi pemanggil tetap diperiksa sebelum mengakses data atau melakukan aksi.
- Gunakan constraint dan transaksi yang sesuai untuk mencegah duplikasi registrasi, check-in, dan skor ketika operasi dicoba ulang atau terjadi bersamaan. Desain mekanisme mengikuti aturan bisnis yang disetujui.
- Gunakan token QR *opaque* tanpa data pribadi. Validasi kelayakan check-in di server. Kebijakan penerbitan, siklus hidup, serta penggunaan ulang mengikuti O-06.
- Gunakan skor final yang memenuhi syarat sebagai sumber leaderboard. Definisi kelayakan dan pengaruh koreksi pada peringkat mengikuti keputusan M8, termasuk O-10 dan O-11.

## Hubungan dengan desain dan operasi

[Database Design](DATABASE_DESIGN.md) menetapkan agenda desain data dan RLS. [Development Roadmap](DEVELOPMENT_ROADMAP.md) menempatkan deployment di Vercel, pemantauan, backup, dan pemulihan pada M11. Parameter lingkungan dan kapasitas ditentukan setelah konfirmasi O-13 dan O-14.
