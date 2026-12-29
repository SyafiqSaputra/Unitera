# UNITERA — UI/UX Guidelines

UNITERA memiliki arah visual premium, modern, imersif, dan animatif dengan identitas yang khas. Kaitkan bentuk visual, ritme, dan motion dengan narasi serta suasana acara yang disetujui. Hindari pola visual generik yang membuat pengalaman terlihat seperti keluaran AI tanpa identitas acara.

## Creative Playground

Ikuti [keputusan palet](DECISIONS.md#creative-playground--24-desember-2026) dan [token global](../src/design/colors.css). Gunakan satu warna latar dominan per bagian. Empat warna bersama hanya untuk objek atau rangkaian yang mewakili keempat misi. Teks biasa berwarna Violet di atas Pink tidak mencapai 4,5:1. Gunakan Deep Ink untuk teks tersebut. Gunakan garis tepi terang pada tombol Violet di permukaan gelap.

Urutan visual beranda dimulai dari poster Pink, fakta acara Deep Ink dan pengantar Cream. Galeri gelap mengantar empat misi, bagian Mint mengangkat kerja sama, dan agenda Amber berbentuk tiket. CTA penutup berada di permukaan gelap. Pertahankan prioritas QR dan kejelasan data di layar tugas.

Saat token berubah, render ulang [modul Blender](../scripts/design/render-union-poster.py) dari root proyek, lalu jalankan `node scripts/design/export-brand.mjs` saat server lokal port 3000 tersedia. Periksa warna dan potongan poster desktop serta mobile, ikon, dan kartu berbagi. Semua aset ini dibuat di proyek tanpa foto peserta.

## Arah pengalaman

| Area | Panduan desain |
| --- | --- |
| Peserta | Prioritaskan informasi dan aksi sesuai fase acara. Pada konteks check-in, peserta harus mudah menemukan dan menampilkan QR pass. Tim dan jadwal mudah dipindai pada layar kecil. |
| Admin | Susun status, pencarian, dan aksi pengelolaan agar mudah dipindai saat operasi acara. Jelaskan dampak aksi penting ketika desain alur dan izin telah disetujui. |
| Juri | Beri konteks penugasan yang jelas serta bedakan skor draf dan final secara visual dan melalui teks. Tampilkan status penyimpanan dan kesalahan. |
| Tampilan langsung | Gunakan hierarki yang jelas untuk membaca hasil dari jarak pandang acara. Pertahankan keterbacaan ketika peringkat atau skor diperbarui. |

## Motion, responsivitas, dan aksesibilitas

- Gunakan motion untuk membantu orientasi ketika berpindah konteks atau melihat perubahan status. Sediakan pengalaman *reduced motion* dengan informasi dan fungsi yang tetap dapat diakses.
- Rancang pengalaman peserta dan admin secara responsif. Periksa keterbacaan, urutan fokus keyboard, indikator fokus, label kontrol, dan kontras visual. Gunakan teks atau simbol pendukung untuk status yang juga memakai warna.
- Rancang state loading, kosong, dan error per alur. Tampilkan informasi yang relevan dan tindakan yang tersedia berdasarkan keadaan aktual.
- Gunakan Tailwind CSS dan shadcn/ui sebagai fondasi implementasi. Terapkan identitas acara secara konsisten melalui tipografi, warna, ilustrasi atau fotografi yang disetujui, dan motion yang sesuai konteks.

## Review desain

Gunakan skill `ui-ux-pro-max` pada tahap kerja UI/UX jika tersedia di environment Codex. Periksa ketersediaannya saat tahap tersebut dimulai. Palet, tipografi, aset, dan rincian identitas ditetapkan setelah narasi dan mockup ditinjau sesuai O-01 dan O-02 di [Decisions](DECISIONS.md). Gunakan [User Flow](USER_FLOW.md) untuk meninjau layar dan state, lalu ikuti tahapan desain dan review aksesibilitas di [Development Roadmap](DEVELOPMENT_ROADMAP.md).

### Syarat desain kampanye V4 sebelum preview

1. **Uji identitas.** Bayangkan wordmark diganti dengan nama acara lain. Jika desainnya masih terasa sama, revisi. Hero UNITERA memakai Union Assembly, empat motif misi, tipografi editorial, dan satu aksi yang sesuai status acara.
2. **Susun satu poster utuh.** Atur judul, karya visual, aksi, dan fakta acara pada satu komposisi. Tolak pola judul di kiri dan kartu ilustrasi mengambang di kanan jika kedua bagian terasa bisa ditukar dengan aset produk lain. Beri setiap bagian halaman komposisi yang sesuai fungsinya, termasuk agenda, cerita misi, alur ikut, dan FAQ.
3. **Periksa setiap elemen.** Buang badge pengisi, angka dekoratif, klaim peserta dan sponsor yang belum terverifikasi, serta efek glow, kaca, gradasi, dan kartu berulang yang sekadar memenuhi ruang. Pakai angka hanya untuk informasi seperti urutan langkah, jam, atau nilai resmi. Gunakan aset orisinal atau berizin dengan asal yang bisa ditelusuri sesuai [spesifikasi V4](UNITERA-MASTER-UI-UX-MOTION-SPEC.md).
4. **Kritik hasil render sebelum membagikan preview.** Periksa sendiri minimal layar 390 dan 1440 px pada tampilan pertama dan saat menggulir. Catat apa yang pertama menarik mata, apakah acara dan aksinya langsung terbaca, apakah material dan tipografi sejalan, serta bagian mana yang tampak generik. Uji 320 px, fokus keyboard, teks diperbesar, dan tampilan tanpa JavaScript atau reduced motion bila berlaku.
5. **Perbaiki sebelum menunjukkan hasil.** Jika ada temuan yang mengganggu identitas acara, hierarki, keterbacaan, atau akses, revisi lalu lihat ulang hasil render. Catat temuan dan perbaikannya di [Progress](PROGRESS.md). Persetujuan akhir visual ada pada pemilik proyek.
