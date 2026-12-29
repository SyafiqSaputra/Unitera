# UNITERA V4 — Review akhir desain

**D7 · 24 Desember 2026 · Kandidat review lokal**

Review ini mencakup desain V4 untuk kampanye, akun, portal peserta, dan ruang operasional yang tersedia. Pemilik proyek dapat menilai desain melalui preview lokal dan bukti visual. Persetujuan desain dan kesiapan menjalankan acara memiliki kriteria masing-masing. [Spesifikasi desain §17–18](UNITERA-MASTER-UI-UX-MOTION-SPEC.md) · [Progres D1–D7](PROGRESS.md)

## Preview

| Layar | Yang ditinjau |
| --- | --- |
| [Beranda](http://localhost:3000/) | Poster kampanye, hubungan empat misi dengan identitas acara, aksi pendaftaran, dan alur scroll. |
| [Detail acara](http://localhost:3000/event/unitera-simulasi-mxyutf9l) · [Misi](http://localhost:3000/event/unitera-simulasi-mxyutf9l/missions) · [Agenda](http://localhost:3000/event/unitera-simulasi-mxyutf9l/schedule) | Hierarki informasi acara simulasi, zona waktu, dan keadaan agenda. |
| [Login](http://localhost:3000/login) · [Pendaftaran](http://localhost:3000/register) | Formulir, tahapan registrasi, dan tujuan login sesuai peran. |
| [Portal peserta](http://localhost:3000/preview/peserta) | Susunan tiket, area QR, dan status pendaftaran. Contoh tiket tidak dapat dipindai. |
| [Admin](http://localhost:3000/preview/admin) | Kuota, status pendaftaran, dan keterbacaan tabel ponsel. [Admin dengan akun demo](http://localhost:3000/admin) membuka alur yang terhubung ke database lokal. |
| [Petugas](http://localhost:3000/preview/petugas) | Simulasi pemeriksaan tiket dan konfirmasi, termasuk pencarian manual. |
| [Juri](http://localhost:3000/preview/juri) | Sesi contoh dan simulasi input skor. [Juri dengan akun demo](http://localhost:3000/judge) membuka daftar penugasan akun. |

Arsip sebelum Creative Playground tersedia dalam [paket ZIP](../playwright/.cache/d7/UNITERA-V4-D7.zip). Paket berisi 36 tangkapan layar, dua video, dan hasil pengambilan gambar. Tangkapan layar operasional menggunakan rute pratinjau dan data sintetis. Kredensial akun demo, data peserta asli, dan QR pribadi tidak disertakan.

- **Poster dan layar peran** · [Beranda desktop](../playwright/.cache/d7/beranda-1440.png) · [Beranda ponsel](../playwright/.cache/d7/beranda-390.png) · [Peserta](../playwright/.cache/d7/peserta-390.png) · [Admin](../playwright/.cache/d7/admin-1440.png) · [Petugas](../playwright/.cache/d7/petugas-390.png) · [Juri](../playwright/.cache/d7/juri-390.png)
- **Motion** · [Desktop, 37 detik](../playwright/.cache/d7/motion-desktop.webm) · [Ponsel, 20 detik](../playwright/.cache/d7/motion-mobile.webm) · [Progres tujuh pose](../playwright/.cache/d7/capture.json)

Pendaftaran acara simulasi telah melewati batas waktu pada saat pengambilan gambar. Screenshot registrasi memperlihatkan keadaan ditutup. Bukti alur pendaftaran terbuka dan persetujuan tiket tercatat pada [pengujian D4](PROGRESS.md#desain-v4--d4-akun-dan-portal-peserta).

## Verifikasi kandidat

| Pemeriksaan | Hasil |
| --- | --- |
| Build produksi lokal dan pemeriksaan tipe | Lulus |
| ESLint | Lulus |
| Vitest | 22 lulus |
| Playwright | 14 lulus |
| Integrasi Data API Supabase lokal | 2 lulus |
| Chromium pada 320, 390, 768, dan 1440 px | Sepuluh rute dimuat tanpa luapan horizontal atau kesalahan JavaScript pada sesi pengambilan gambar. |
| Video dan pose | Kedua video berhasil diputar dan digeser ke posisi waktu lain di Chromium. Tujuh pose terukur pada progres 0, 0,20, 0,36, 0,52, 0,68, 0,85, dan 1,00 di kedua ukuran layar. |

## Arsip pemeriksaan D7

| Kriteria | Status dan bukti |
| --- | --- |
| Identitas visual dan komposisi | Arah V4 tersedia pada kampanye dan layar peran. Tinjau konsistensi Union Mark, hierarki Bricolage dan Source Sans 3, warna, dan penempatan aksi utama. Sumber poster dan lisensi font dicatat di progres. |
| Motion pada kampanye | Rekaman desktop dan mobile mencakup intro, perubahan bentuk saat scroll, scroll mundur, dan bagian penutup. Rekaman memakai Chromium dengan software WebGL. Uji D6 sebelumnya mencakup reduced motion, fallback, dan pelepasan konteks renderer. |
| Aksesibilitas | Audit D6 mencakup axe, keyboard, 200% ukuran teks dasar, kontras, dan reflow. Review perangkat fisik dan pembaca layar manual masih terbuka. |
| Performa | LCP lokal 1,24–2,07 detik dan CLS 0,0016–0,0029 pada tiga pemuatan mobile terthrottle di D6. Pengukuran lapangan dan kestabilan heap pada sesi panjang masih terbuka. |
| Katalog motion | Portal dan ruang operasional belum mencakup seluruh M01–M33. Gerak yang bergantung pada skor resmi, perubahan peringkat, atau publikasi menunggu sumber status terkait. Cakupan parsial tetap terbuka untuk review. |
| Rilis | Build kandidat tersedia untuk review. Persetujuan desain dan izin deployment masih menunggu pemilik proyek. |

## Pekerjaan yang masih terbuka

| Dampak | Pekerjaan |
| --- | --- |
| Operasi acara | Implementasi check-in kamera dan pencarian manual dengan konfirmasi server, riwayat dan koreksi kehadiran, serta uji pemindaian QR pada perangkat fisik. SOP identitas, fallback, jendela kehadiran, dan kewenangan koreksi mengikuti gerbang Fase 5. [Rencana implementasi](IMPLEMENTATION_PLAN.md) |
| Hasil resmi | Implementasi draf dan finalisasi skor, klasemen, publikasi hasil, laporan/ekspor, pengumuman, dan antarmuka audit sesuai fase produk terkait. |
| Kesiapan pengguna | Uji pembaca layar dan ponsel fisik, pengantaran verifikasi email, dan latihan operasional dengan peran yang berwenang. |
| Kesiapan lingkungan | Verifikasi domain dan kartu berbagi, pengukuran Core Web Vitals lapangan, serta pemisahan lingkungan review dari data produksi sebelum keputusan deployment. |

Review desain berfokus pada poster dan aksi utama, ritme motion di desktop dan ponsel, serta kejelasan prioritas tindakan di portal peserta, admin, petugas, dan juri.
