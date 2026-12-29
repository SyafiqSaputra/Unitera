# UNITERA — Master UI/UX, Brand & Motion Design Specification

**Edition:** V4.0 · Total visual reboot · Implementation baseline for Codex  
**Date:** 23 Desember 2026  
**Owner:** Syafiq  
**Product:** UNITERA — internal corporate team-building event, one-time event  
**Document language:** Bahasa Indonesia; technical identifiers in English  
**Decision status:** konsep event, fungsi dan flow PRD lama dikunci oleh owner; design direction di bawah adalah usulan spesifikasi produksi yang harus diimplementasikan sebagai satu sistem dan diverifikasi melalui preview, device testing, dan sign-off. Ini bukan klaim website, aset final atau prototype telah dibuat.

> **Design thesis:** Beda divisi, satu tim. Visual UNITERA adalah acara yang hidup, bukan template aplikasi. Motion memperlihatkan bagaimana unit-unit yang berbeda menemukan ritme dan menjadi satu. Semua interaksi operasional tetap jelas, cepat, dan bisa digunakan karyawan beragam usia.

---

## 00. Cara memakai dokumen ini (WAJIB untuk Codex)

1. Baca file ini **secara lengkap** sebelum menyusun phase development, coding UI, atau memilih komponen. Gunakan bersama `UNITERA-PRD-COMPLETE.md` (v2.0, 22 Des 2026) sebagai source of truth domain, business rule, permission, data, API, dan stack. File ini menjadi source of truth **visual/UX/motion**; menggantikan seluruh keputusan visual V1–V3, bukan menggantikan fungsi atau arsitektur PRD.
2. Prioritas: latest explicit owner decision → PRD untuk domain/security/behaviour → dokumen ini untuk art direction/UI/motion → existing repository/AGENTS.md constraints → skill/referensi pihak ketiga. Jika konflik domain, stop affected part, jelaskan dan minta approval. Jangan mengubah requirement karena referensi terlihat menarik.
3. Dokumen ini sengaja bukan HTML hasil jadi. Semua ukuran, token, state, curve, layout, wireframe, asset brief, acceptance criteria dan workflow implementasi berada dalam satu MD. Asset biner final (foto, font, poster, model) wajib dibuat/diperoleh dan di-review ketika implementasi; wireframe bukan pengganti visual sign-off.
4. Jangan mulai membuat seluruh website sekaligus. Audit repo dan fase yang sudah berjalan; cocokkan route, data contract, auth, komponen. Susun phase plan dan minta approval owner sebelum coding phase yang mengubah banyak area. Jangan overwrite atau regress fitur yang sudah berjalan.
5. Author dengan **semantic HTML, Next.js App Router + TypeScript + Tailwind + shadcn/ui primitives existing**, Supabase backend sesuai PRD; tambahkan GSAP + @gsap/react + Three.js secara scoped. Jangan ganti stack tanpa keputusan owner.
6. Jangan copy screenshot, code, logo, layout persis, ilustrasi, atau aset Dribbble/website lain. Referensi hanya untuk prinsip visual, pacing, responsive composition, dan QA. Gunakan art direction UNITERA sendiri.
7. Demo data hanya dalam dev/story fixture, berlabel jelas dan tidak pernah dianggap data produksi. Jangan tampilkan tanggal/venue/kuota/harga/leaderboard yang tidak disahkan. Jangan mengarang foto peserta atau mengklaim dokumentasi event yang belum berlangsung.
8. Target desktop **dan** mobile: pengalaman motion yang setara secara naratif dan visual. Sesuaikan trigger dan kualitas rendering, bukan memangkas desain menjadi landing statis generik. Reduced motion, no-WebGL, koneksi lambat, atau perangkat lemah merupakan fallback aksesibel, bukan mode yang dipaksakan.

### 00.1 Reading map

- 01–03: brief, research, positioning, art direction.
- 04–06: identitas brand orisinal, asset direction, design tokens, responsive grid.
- 07–09: web architecture, public experience, semua screen role dan state.
- 10–14: motion system, easing, choreography, Three.js, component micro-interactions dan accessibility/performance.
- 15–18: implementation architecture, UI Skills, phase proposal, QA/test criteria.
- 19–21: audit, asset inventory, engineering kickoff prompt, source ledger.

### 00.2 Non-goals / guardrails

- Tidak redesign konsep empat mission, team assignment, approval, eligibility, attendance, rubric, scoring, tie-break, auth, dan lifecycle.
- Tidak membuat digital game engine, marketplace, payment/checkout, register publik bebas, gamified reward currency, optional P1 live display atau fitur baru sebagai P0.
- Tidak memaksakan animasi promo ke admin/scanner/judge. Motion yang menghentikan input, menyembunyikan CTA, atau mengubah fakta bukan premium.
- Tidak berubah menjadi theme esports/cyberpunk, SaaS enterprise landing, HR portal, adventure infantil, atau template event musik.
- Tidak memasang branding/logo perusahaan fiktif sebagai logo resmi. UNITERA mempunyai logo/event identity sendiri; slot penyelenggara configurable bila suatu saat aset resmi tersedia.

---

## 01. Product context, audience dan design requirements

### 01.1 Konsep yang dipertahankan

UNITERA mempertemukan karyawan lintas departemen melalui empat tantangan fisik kolaboratif. Tema event corporate team-building tetap. Acara satu kali, untuk seluruh karyawan termasuk level manajemen dan senior; bukan hanya generasi muda. Bahasa utama Indonesia, nama misi Inggris. Peserta individual, tim ditentukan panitia, bukan self-service.

| Baseline | Implikasi desain |
|---|---|
| Satu event aktif; acara internal, gratis | Landing single-event, CTA daftar/masuk, tanpa harga/paket/networks marketplace |
| Kapasitas awal 200 approved (configurable) | Kapasitas hanya tampil bila server/panitia mengizinkan; tidak hardcode 200 |
| Account → verified email → form → review pending | Stepper yang jelas, status akun terpisah dari registrasi |
| APPROVED → satu QR pribadi aktif | QR hanya ketika eligible, tanpa menunggu tim; tiket bukan undangan semua tim |
| Tim 4–5, generator balanced/random + review manual | Team reveal berbasis data yang published; tidak ada pilih tim/invite sendiri |
| Min. empat anggota hadir untuk kompetisi | Attendance status jelas; jangan otomatis menentukan eligibility client |
| Empat misi fisik, masing-masing max 100, total max 400 | Empat motif/warna, nama dan format dipertahankan; hasil hanya resmi |
| Mind Maze, Build Lab, Brain Blitz, Strategy Room | Empat pilar identitas visual; tidak mengganti game |
| Total resmi → Mind Maze → shared rank | Rank resmi dari server, seri dan unranked ditangani; jangan animasikan rank palsu |
| Visitor, Participant, Staff, Judge, Event Admin, Super Admin | Experience berbeda menurut peran; menu & permission server-authoritative |
| Stack sesuai PRD | Next.js/Supabase/Tailwind/shadcn; chart Recharts bila memang diperlukan |
| Draft/unpublished tidak boleh bocor | Placeholder menjelaskan belum diumumkan, bukan data fiktif |

### 01.2 User jobs dan konteks

| Role / situasi | Yang harus tercapai | Kualitas pengalaman | Prioritas |
|---|---|---|---|
| Employee baru melihat link di WhatsApp/desktop kantor | Langsung paham apa event, untuk siapa, kenapa ikut, cara daftar | Exciting, hangat, high clarity | Motivasi & konversi |
| Employee 40–60+ / jarang pakai situs | Baca ukuran yang nyaman, pendaftaran jelas, tanpa gesture tersembunyi | Approachable, predictable | Accessibility |
| Pendaftar menunggu approval | Paham status, tracking, langkah berikut | Tenang, tidak ambigu | Trust |
| Peserta di venue, cahaya terang / sinyal terbatas | Buka QR dan jadwal dengan cepat | Mobile-first, hit area lebar, contrast | Task speed |
| Petugas check-in | Scan, validasi, konfirmasi dan next scan | Reliable, high contrast, low distraction | Operational safety |
| Juri di arena | Pilih tim, input rubrik, draft, finalize | Error-resistant, single task | Accuracy |
| Admin | Review, tim, jadwal, attendance, skor, hasil dan laporan | Dense but clean, actionable | Efficiency |
| Event selesai | Melihat hasil final tanpa bingung data | Celebratory namun faktual | Closure |

### 01.3 Experience modes

- **Campaign / Promotional:** editorial poster + interactive object. Variance desain 8/10, gerak 9/10, density 3/10. Art direction kuat; CTA dan konten dapat diakses segera. Satu visual utama per section.
- **Participant / Portal:** identity in pocket. Variance 5/10, motion 5/10, density 5/10. Mobile task-first, state dan next action selalu didahulukan. Pattern brand pada pass/mission/teams.
- **Operations / Admin/Staff/Judge:** neutral console. Variance 2/10, motion 2/10, density 8/10 admin / 4/10 staff-juri. Grid editorial dipertahankan dalam bentuk tipografi, warna, ikon, spacing, dan outline. Tidak memakai magnetic cursor, parallax, atau 3D global.
- **Public result:** editorial celebration yang tetap readable, nilai resmi tahun/event yang benar. Animation hanya sekali ketika publication benar-benar berubah, bukan saat refresh biasa.

### 01.4 Experience principles (uji setiap desain)

1. **People first:** headline dan orang/manfaat antes teknologi.
2. **One focal point per view:** hierarchy jelas, satu primary CTA.
3. **Movement tells the story:** gerak assembling, connecting, passing, rotating, revealing; bukan layer melayang acak.
4. **Brand is a system:** motif empat module konsisten dari poster ke digital pass, badge, wayfinding dan motion.
5. **Functional calm:** tambah motion saat pengguna eksplorasi; kurangi saat mengisi, memindai, menilai, atau menyelesaikan transaksi.
6. **Real, designed, credible:** real photos, original vector, intentional typography, material 3D dibuat sendiri, tidak terlihat AI slop.
7. **Inclusive:** core semantics dan navigasi tidak bergantung pada vision, hover, speed, animation, gesture, atau WebGL.

---

## 02. Reference research & transfer matrix

**Metodologi:** eksplorasi kualitatif referensi user + case study event website + official engineering/accessibility docs pada 23 Des 2026. Sumber R1–R5 adalah design shots, bukan bukti usability atau performa situs produksi. Untuk R2/R4, detail diperoleh dari deskripsi kreator yang tampil dalam browser; player media belum berhasil diputar penuh sehingga tidak mengklaim mengukur timing/kurva aktual. R1/R3/R5 diperiksa melalui halaman/deskripsi dan metadata yang tersedia, bukan reverse-engineer rekaman animasi. R6–R10 case studies/deskripsi pembuat. Semua pembacaan diinterpretasi untuk UNITERA; jangan menyalin karya visual.

| Ref | Bukti yang relevan / fokus | Ambil untuk UNITERA | Jangan ambil |
|---|---|---|---|
| R1 Confidency, Responsive Event Management Mobile App Landing Page | Kreator menekankan hierarchy editorial, bold type, responsive dan presentasi produk | Layout mobile yang dirancang sendiri; CTA jelas; preview tiket sebagai bukti manfaat | Gradient generik, framing sebagai ticket marketplace, app mockup berulang |
| R2 Jabel Ahmed, Vertrio | Kreator menjelaskan rising headline, masked photos, statement fill on scroll, collage, marquee yang berubah mengikuti scroll, rolling list | Choreography hero + masked graphic reveal, section dengan ritme yang berbeda; kinetic marquee hanya decorative/terkontrol | Meniru blob, layout, palet, doodle atau intro identik; marquee agresif, copy berulang yang mengganggu |
| R3 Arif Mahmud, HEXA animated | Shot memperkenalkan event landing animated dengan professional/innovative tone; timing aktual belum terverifikasi | Motion-led first impression, pergantian section yang koheren; jadikan aspirasi motion craft | Jangan menebak visual detail yang tidak terlihat; jangan meniru komposisi tepat |
| R4 Lia, Waypoint | Kreator menjelaskan wordmark besar dengan video, stats, horizontal services, stacked panels, fades, custom cursor, responsive/reduced motion; ia juga menyatakan foto dan video adalah AI-generated | Tipografi menyatu dengan visual, stacked mission storytelling, cursor contextual, minimal accent untuk action, reduced motion | **Tolak foto/video AI dari referensi**, auto-carousel tanpa kontrol, horizontal scroll yang memaksa atau seluruh layout persis |
| R5 vino_costa / Roobinium, Dark Glow | Dark glow untuk ticketing; high contrast dengan aksen terang dari palet yang ditampilkan | Dark section sebagai puncak cerita/CTA dan kontras tiket | Nightclub/cyberpunk look, neon blur, glow global, checkout |
| R6 OFFF website / Ofir Design | Brand festival sebagai platform programming, informasi, ticketing yang menyatu | Visual system harus menjadi content system, informasi event dan CTA bukan tambahan belakangan | Identitas OFFF, layout dan font yang sama |
| R7 Awwwards Conference Amsterdam / nk.studio | Pengalaman WebGL merepresentasikan kota dan spirit event sambil mengarahkan program | Satu dunia/objek 3D yang berhubungan dengan konsep UNITERA; controls tetap HTML | City recreation, audio autoplay, rendering mahal tanpa fallback |
| R8 Awwwards Conference Tokyo / SHIFTBRAIN × Garden Eight | Identitas budaya melalui artwork berdasarkan real cityscapes dan kejutan transisi | Local authenticity, ilustrasi dari observasi/foto yang sah, transisi yang berkaitan dengan konsep | Menyalin manga, kota, palet, atau ilustrasi; eksotisasi |
| R9 OFF Festival case study | Countdown, lineup/calendar, CMS, video, editing system | Jadwal dan info event sebagai data nyata; reusable design surfaces | Music festival gimmick, jam palsu, ticker permanen |
| R10 OFFF Forum / ref.digital | Creative direction, type system sebagai identitas, site berubah dari promosi ke pocket guide lalu archive | State-aware event experience sebelum/saat/setelah event; konsistensi typography antar mode | Copy brand font, membangun archive berlebihan dari scope |

### 02.1 Findings and design choices

- **Anchor:** Vertrio memberi arah warmth + scroll choreography; Waypoint memberi disiplin editorial + clarity; OFFF memberi model event identity; Awwwards Amsterdam memberi alasan memakai 3D. **Perbedaan UNITERA:** logo modular berdasarkan empat misi, narasi lintas departemen, pass dan mission-ready experience.
- **Borrow pattern, not appearance:** headline masked reveal, asymmetrical composition, responsive artwork, layered mission cards, color chapter transition, one meaningful object; tidak ada screenshot referensi yang jadi background/asset.
- **Reject default template patterns:** hero dua kolom generik dengan badge "next-gen", 3 icon benefit cards berulang, semua section rounded-xl, stock AI pseudo-3D gradient, fake stats, fake social proof.
- **Decision filter:** apakah membuat orang kantor paham event? Apakah meningkatkan trust/interest? Apakah motion menjelaskan konsep/waktu/aksi? Apakah masih bisa digunakan tanpa 3D? Jika tidak, hapus.
- **UI/UX Pro Max local study:** menjalankan design-system query untuk promotional (variance 8, motion 9, density 3) dan operations (variance 3, motion 3, density 8), plus GSAP parallax/scroll reveal, Next.js dan Three.js stack queries. Hasil memberi hero-centric conversion, app shell/data table/detail panel, scoped parallax, lifecycle cleanup, one renderer. Output warna purple/orange dan body Playfair ditolak karena tidak sesuai brand UNITERA dan kebutuhan body readability; aturan di dokumen ini adalah synthesis terkurasi, bukan menyalin output skill.
- **Evidence limitation:** tidak ada A/B testing, font proof komprehensif, field performance, atau evaluasi pengguna riil. QA target di sini harus benar-benar diuji. Referensi dapat berubah atau dihapus.

---

## 03. Creative direction — "UNITERA / Kinetic Expedition"

**Nama event tetap UNITERA.** Kinetic Expedition adalah nama internal art direction, bukan penggantian konsep, nama event, misi, atau storyline PRD. Mengembangkan spirit expedition sebelumnya menjadi visual yang lebih kontemporer, bukan tema jungle/adventure cliché atau RPG.

**Brand promise:** "Beda divisi, satu tim."  
**Primary campaign headline:** "Keluar dari rutinitas. / Jadi satu tim."  
**Secondary line:** "Empat tantangan. Satu pengalaman bersama."  
**Support line:** "UNITERA adalah pengalaman team-building internal yang mempertemukan rekan lintas divisi melalui empat misi kolaboratif."  
**Main CTA:** "Daftar UNITERA" saat registration open; "Masuk" sebagai secondary; lihat lifecycle matrix.  
Tidak menjanjikan jadwal/lokasi/kapasitas yang belum disahkan. Headline dapat disesuaikan owner sebelum publish tetapi pertahankan ringkas dan human.

### 03.1 Moodboard in words

- **Editorial festival:** headline oversized, poster lines, intentional whitespace, photographic contact sheets.
- **Spatial adventure:** empat bentuk solid yang dapat berputar/bergeser secara mekanis, floor markings/wayfinding bukan peta fantasy.
- **Playful modern:** blocks berwarna, corner cut, badges seperlunya, asymmetric typography, bentuk tactile.
- **Premium restraint:** palet paper/ink sebagai foundation; warna cerah terkontrol; tidak pakai 12 jenis accent sekaligus. Matte surfaces, quiet shadow.
- **Human story:** momen real tangan, alat, working together dan ekspresi genuine; intergenerational, tanpa stereotip corporate.
- **Print ↔ digital:** key art harus bisa diterjemahkan ke backdrop, lanyard, poster, team sign, ticket; sebuah event brand sungguhan.

### 03.2 Visual recipe

Setiap promotional section terdiri dari satu headline atau message, satu primary composition (object, poster/photostrip, mission visual, timeline) dan supporting content ringkas. Rule of thirds, baseline alignment, alternating density. Bukan grid 3 kartu untuk setiap blok. Boleh full-bleed background, tapi text berada dalam content grid dan tidak ditaruh pada area foto unpredictable.

**Komposisi yang diutamakan:** large type 2–3 baris; bentuk modular masuk/keluar grid secara terkontrol; cropping foto intentional; shape sebagai frame atau separator; typography menjadi struktur. **Rhythm:** bright entry → bold dark visual → paper content → dark mission gallery → paper how-to → accent dark close. Jangan bikin light/dark berganti tiap 200 px hanya karena trend.

---

## 04. Brand identity & asset direction

### 04.1 Logo system (original construction brief)

**Concept: UNITERA Union Mark.** Empat elemen berbentuk siku/rail mengitari ruang negatif di tengah, seperti empat jalur yang menuju satu pertemuan. Setiap elemen terpisah tetapi membentuk simbol yang utuh. Bentuk tidak menyerupai logo perusahaan, karakter, atau brand yang sudah ada secara sengaja. Wajib review kemiripan merek sebelum produksi final; tidak ada klaim clearance merek.

Grid 64×64. Module base: L-shaped track dengan tebal 9, outer corner radius 5, inner radius 2–3, mengikuti frame 48×48; rotational symmetry 90°. Spec awal path sederhana di bawah dapat dijadikan seed desain vektor, **bukan hasil eksplorasi/finalisasi logo visual**. Empat quarter arms memiliki negative gaps; jangan close gap atau menambah efek 3D pada logo UI kecil.

```svg
<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <path id="arm" d="M8 8 H28 V17 H17 V28 H8 Z"/>
  </defs>
  <g fill="currentColor">
    <use href="#arm"/>
    <use href="#arm" transform="rotate(90 32 32)"/>
    <use href="#arm" transform="rotate(180 32 32)"/>
    <use href="#arm" transform="rotate(270 32 32)"/>
  </g>
</svg>
```

Production designer/Codex: refine radii/spacing on optical grid; test silhouettes monochrome at 16/24/32 px; if four fragments look like random corners, rebalance inner void and junctions in a design preview, preserve rotational concept. For multi-color campaign use each module as separate path with semantic mission fill. Avoid IDs colliding across multiple SVG instances: external sprite or inline paths with unique IDs. Wordmark: capital UNITERA with Bricolage Grotesque (custom final outlines/kerning after approval), weight 750–850, tracking −.04em; tweak U and R shape manually, don't use a random display font as unchanged final logo.

| Lockup | Use | Rules |
|---|---|---|
| Primary horizontal | header, footer, printed pass | mark left + wordmark; gap 0.35× cap height; clearspace ≥1 module thickness |
| Stacked | event poster, social OG image | mark above, centered or aligned to typography grid; no tagline required |
| Mark-only | favicon, loading indicator, small app symbol | monochrome; clear at 16/24/32; not animated for loading unless useful |
| Reverse | dark surface | paper mark + paper type; never use dark mark on dark |
| Mission colors | campaign large art / wayfinding | four fills; wordmark and body remain ink/paper |
| Emboss / outline | pass/watermark | contrast and QR quiet zone preserved; not behind text |

Minimum digital recommended horizontal lockup 112 px wide; mark-only 20 px (favicon 16 tested separately). No stretched logo, random gradient, drop shadow, glowing outline, bevel on actual identity, arbitrary rotation of lockup, or default text "UNITERA" pretending to be approved artwork.

### 04.2 The UNITERA Object / signature visual

**Object:** The Union Assembly — 4 chunky modular arms derived from Union Mark, extruded/inset mechanical pieces, each with tactile rounded edges and a distinct mission color. 2D mark is the skeleton, 3D object the campaign expression, not a logo replacement. Forms resemble fabricated painted resin/foam or powder-coated material, not candy, chrome, glass blob, or sci-fi hologram. Each module has primary plane, soft bevel, subtle material roughness. Camera angled to show depth. Dramatic but soft directional lighting; optional floor shadow inexpensive. No particles by default, no HDR loading requirement, no noisy texture.

- Start: four separate units distributed in space, readable logo/CTA in HTML.
- During story: each unit moves on an authored path related to its mission; rotate toward alignment.
- Assembly: four units approach one shared frame and settle in joint configuration.
- Close: assembled form (still or very gentle one-shot settle) under final CTA.
- User can move pointer slightly over scene or tap/select module; visual response limited; clicking/tapping a module cannot be the only way to access content.
- Static fallback: original vector of all four modules, split and joined variants built from same geometry. Same dimensions/crop as canvas, no loading jump.

### 04.3 Four distinct mission motifs

Mission identity is visual interpretation only. Actual rules, scoring, timing and eligibility stay PRD. Do not rename.

| Mission | Visual shape | Color | Image brief | Motion character |
|---|---|---|---|---|
| Mind Maze | Offset rails, route/circuit with open corners | Sky Blue | Overhead hands solving physical clue/puzzle | Guided movement with 90° turns, reveals in steps |
| Build Lab | Vertical/stacked blocks, interleave | Terracotta | Cropped hands arranging uniform building material | Components stack/drop with controlled settle |
| Brain Blitz | Alternating paired tiles, pulse not flash | Citron | Thinking/discussion, answer cards; no fake test UI | Fast 2-step flip/slide, short stagger |
| Strategy Room | Split path/diamond decision stamp | Lilac | Group planning on physical resource tokens or paper | Pieces align then converge with deceleration |

Use mission name + symbol + text in cards, schedule, admin and judge. Color alone forbidden for mission identity. The four colors are not semantic status colors, and team colors must be separate metadata.

### 04.4 Photography, stills and production asset rules

1. Prefer original real photos from organizer, employees who consent, real setup/test, or appropriately licensed documentary stock. If unavailable, use designed graphic assets or still-life of relevant physical tools photographed/created procedurally. No need to invent people. Do not label stock photos as UNITERA footage.
2. Art direction: natural light / intentional event flash, believable hands/props, candid framing, warm neutral grade, motion blur only in photography; diverse adult age range, inclusive teamwork. Avoid false official branding, fake logos, businesspeople pretending to high-five, overly smooth faces, surreal geometry, AI slop.
3. Campaign photo hero supporting collage: one main photo, 1–2 detail crops max; no walls of thumbnails. Mission images 3:2 horizontal or 4:5 portrait; portal mission thumbnail 96×72 or 120×90 fixed aspect. All crop focal point specified, don't crop head/hands badly; responsive `object-position`.
4. 3D authored with procedural geometry in Three.js or manually modeled Blender. Original shapes, no image-generation dependency. Flat vector art can be hand-designed SVG/Illustrator/Figma. No copied artwork from Dribbble.
5. Asset provenance register: file, source URL/creator, permission/license, attribution, usage restrictions, consent status, alt text, crop focal position, export variants, file bytes; if not verified, don't ship. Photos of actual employees are private, use only with authorization.
6. Target WebP/AVIF photos, SVG vectors, GLB optional; no external stock/image hotlinks in production. Save assets in repo according to asset policy. Preview drafts can use labeled graphic placeholder rather than fake event photography.
7. Do not place essential text inside rendered bitmap; real HTML copy accessible, responsive. Decorative artwork `alt=""`; meaningful photo alt describes purpose; avoid repeating caption.

---

## 05. Design system & tokens

### 05.1 Palette: Paper, Forest, Citron

A deliberate warm editorial foundation chosen for corporate approachability and festival energy. Not old V3 palette reuse, not generic purple SaaS. Light is a warm poster-like paper, dark is forest ink not black nightclub. Accent only where emphasis or meaningful distinction is needed. Colors are original decisions subject to prototype sign-off.

| Primitive | Hex | Rule |
|---|---|---|
| Ink | #162622 | Primary text, brand mark, on bright surfaces |
| Paper | #F5F0E6 | Main light campaign bg |
| Chalk | #FFFDF6 | form/table/card white; contrast with paper |
| Forest | #1B322B | Dark campaign and distinctive surfaces |
| Moss | #355B4E | light-mode focused stroke/link/outline when appropriate |
| Muted ink | #53655D | Secondary light text |
| Fog | #B3C3B6 | Secondary dark text |
| Soft line | #D8DCD2 | decorative divider light only; not sufficient control boundary alone |
| Citron | #D9F36B | campaign CTA on forest; Brain Blitz |
| Terracotta | #F16C4C | Build Lab/module accent (ink text only) |
| Sky | #A8CCEC | Mind Maze |
| Lilac | #D2C4EC | Strategy Room |

**Usage composition ratio guidance:** 65–75% dominant neutral (paper/forest), 20–30% imagery/darker or lighter contrast plane, 5–10% vivid color. Mission chapters can use larger mission-color plane deliberately; never four equal neon colors in tiny UI. CTA only citron-on-ink/forest or forest-on-paper, label contrast tested, no accent competing with errors.

### 05.2 Semantic tokens, CSS contract

Define primitive + semantic mapping centrally; use Tailwind theme variables and shadcn aliases. No raw hex in individual component code except generated assets/config. Campaign sections use explicit `data-surface` (light/dark/mission) independent of OS apps theme. Portal/ops theme default light; provide accessible dark theme if project supports user preference, persist only chosen preference. Test both. Canvas and assets receive same token references, not separate palette.

```css
:root {
  --ink:#162622; --paper:#F5F0E6; --chalk:#FFFDF6; --forest:#1B322B;
  --moss:#355B4E; --muted-ink:#53655D; --fog:#B3C3B6; --line:#D8DCD2;
  --citron:#D9F36B; --terra:#F16C4C; --sky:#A8CCEC; --lilac:#D2C4EC;
  --surface:var(--paper); --surface-raised:var(--chalk);
  --surface-contrast:var(--forest); --text:var(--ink); --text-muted:var(--muted-ink);
  --stroke:#697C72; --stroke-subtle:var(--line); --focus:var(--moss);
  --action:var(--forest); --action-fg:var(--chalk);
  --action-campaign:var(--citron); --action-campaign-fg:var(--ink);
  --status-success-bg:#DEF3E6; --status-success-fg:#135D3F;
  --status-warning-bg:#FBECCB; --status-warning-fg:#805116;
  --status-danger-bg:#FCE7DF; --status-danger-fg:#8F2F1B;
  --status-info-bg:#E2EDF8; --status-info-fg:#31567B;
  --status-review-bg:#EEE9FA; --status-review-fg:#4D4268;
  --mission-maze:var(--sky); --mission-build:var(--terra);
  --mission-blitz:var(--citron); --mission-strategy:var(--lilac);
  --space-1:4px; --space-2:8px; --space-3:12px; --space-4:16px;
  --space-5:20px; --space-6:24px; --space-8:32px; --space-10:40px;
  --space-12:48px; --space-16:64px; --space-20:80px; --space-24:96px;
  --radius-control:8px; --radius-panel:12px; --radius-ticket:16px;
  --radius-art:24px; --radius-pill:999px;
  --shadow-panel:0 2px 8px rgb(22 38 34 / .08);
  --shadow-overlay:0 16px 44px rgb(22 38 34 / .16);
}
[data-surface="dark"], [data-theme="dark"] {
  --surface:var(--forest); --surface-raised:#233D35;
  --surface-contrast:var(--paper); --text:var(--paper);
  --text-muted:var(--fog); --stroke:#8EA499; --stroke-subtle:#415E52;
  --focus:var(--citron); --action:var(--citron); --action-fg:var(--ink);
}
/* A nested explicit light section inside a dark app must reset full semantic block. */
```

Map shadcn `background, foreground, card, card-foreground, border, input, ring, primary, primary-foreground, muted, muted-foreground, destructive` to semantic tokens; use current project Tailwind syntax compatible with installed version. Light control boundary uses --stroke, not --stroke-subtle. Status chips on dark use the same light status fill with dark status text, or separately contrast-test dark variants; no untested opacity blending.

### 05.3 Checked color contrast (WCAG relative luminance, static pairs)

Calculated locally via RGB linearization, not runtime screenshots; final gradient/photo/overlay/disabled/focus combinations still require testing.

| Foreground / Background | Ratio approx. | Use |
|---|---:|---|
| Ink / Paper | 13.86:1 | Main text |
| Muted ink / Paper | 5.46:1 | Secondary text |
| Paper / Forest | 12.02:1 | Dark header |
| Fog / Forest | 7.41:1 | Dark supporting copy |
| Ink / Citron | 12.73:1 | CTA and Blitz |
| Ink / Terra | 5.24:1 | Build |
| Ink / Sky | 9.38:1 | Maze |
| Ink / Lilac | 9.63:1 | Strategy |
| Ink / Chalk | 15.46:1 | Form/table |
| Moss / Paper | 6.70:1 | Focus/link |
| Success dark / pale success | 6.78:1 | Status text |
| Warning dark / pale warning | 5.78:1 | Status text |
| Danger dark / pale danger | 6.81:1 | Status text |
| Info dark / pale info | 6.44:1 | Status text |
| Review dark / pale review | 7.70:1 | Status text |

Target normal body 4.5:1 minimum, large text 3:1, meaningful controls/focus/boundary 3:1 against adjacent background where applicable. Do not assume white on Terra passes; use Ink as specified. If dark mode surface differs, recompute composition. Links underline or other non-color indication.

### 05.4 Typography

**Recommended final family direction:** Bricolage Grotesque variable for campaign display and selected participant headings; Source Sans 3 variable for reading, forms, operations and numbers. The display font has editorial personality without default overused Inter/Poppins/Space Grotesk look. Source Sans has a humanist structure and calm reading. Verify redistribution/license from actual font artifacts, subset latin + glyphs required by locale, retain license notices. If installed family missing or final proof fails, use carefully selected alternatives, e.g. Manrope for display / system sans for body; owner approves visual proof before changing. Do not use serif for body just because database suggested it. Use one display + one body, not a third decorative family.

| Role | Desktop / mobile | Weight + line-height | Tracking |
|---|---|---|---|
| Campaign H1 | clamp(64px, 8vw, 144px) / clamp(42px, 11vw, 72px) | 750–850 / .92–1.0 | -.055em |
| Campaign section H2 | clamp(48px, 5vw, 92px) / 36–54px | 700–800 / 1.0–1.08 | -.04em |
| H3 / mission title | 32–44px / 26–32px | 650–750 / 1.1 | -.025em |
| Portal title | 36–42px / 28–34px | 650–750 / 1.08 | -.025em |
| Admin title | 28–32px / 24–28px | 650–700 / 1.2 | -.02em |
| Lead | 20–24px / 18–20px | 400–500 / 1.45 | normal |
| Body | 17–18px / 16–17px | 400 / 1.5–1.6 | normal |
| Label/control | 15–16px | 550–650 / 1.35–1.5 | normal |
| Metadata/table | 13–15px | 400–600 / 1.4 | normal |
| Numeric KPI/rank | 28–44px | 650–750, tabular-nums | -.025em |
| Small caption | 13–14px minimum | 400–500 / 1.4 | normal |

Use text-wrap: balance on short headings with realistic text; no forced letter breaking. Body width 55–72ch desktop, 35–60ch mobile depending on width. Only functional status/labels may use uppercase with .08em tracking; avoid screaming body in caps. Real labels in Indonesian, not filler English. Use tabular numbers for scores, counts, timestamps, and avoid changing width during number transition. Font self-host with next/font or existing pipeline; preload one critical face/weight subset, font-display swap; measure fallback metrics/CLS. Font design proof must include Indonesian long labels, numerals, diacritics, mixed-case names at 320px and 200% zoom.

### 05.5 Grid, rhythm, radius, elevation, icons

| Breakpoint | Grid | Gutters / gaps | Layout |
|---|---|---|---|
| 320–479 | 4 cols | 16 px / 12–16 | single column; short line wrapping; bottom nav |
| 480–767 | 4 cols | 24 px / 16 | art may span, stack actions |
| 768–1023 | 8 cols | 32 px / 20–24 | 2-column applicable |
| 1024–1439 | 12 cols | 40–48 px / 24 | asymmetrical poster composition / sidebar |
| ≥1440 | 12 cols | 56–64 px / 24–32 | max content 1440 px; fullbleed surfaces outside |

Spacing 4/8px rhythm. Campaign section padding clamp(56px, 7vw, 120px), hero min-height 82svh–95svh (not locked 100vh; ensure CTA), mobile section 48–72 px. Portal main 16–24 px, desktop 32; content max 1160. Ops desktop main 24–32 and dense rows 44–52 px. Fixed elements account for CSS safe-area-inset and scroll padding. z-index: base 0, art 1, content 2, sticky 20, nav 30, overlay 50, toast 60, drag overlay 70; don't arbitrarily use 99999.

Buttons and inputs min touch area 44×44 CSS px (48 primary), spacing 8. Desktop dense table secondary actions still accessible; not all panels rounded. Campaign corner cut/large radius only as visual focal; data table 8–12 radius or border/no radius. No glass everywhere. Shadow only floating overlays/ticket/selected focus when necessary. Lucide consistent 20 or 24 px, stroke ~1.75–2; accessible icon-only labels. Custom mission icons are original SVG, align stroke or solid visual family.

## 06. Responsive and content architecture

### 06.1 Layout templates

**Campaign:** editorial container with deliberately different sections, sticky small nav with wordmark, accessible anchor links and single CTA. Main scroll native. No site-wide loader. Hero, story, missions, logistics, CTA; all sections SSR, canvas optional overlay.

**Participant:** narrow mobile shell, header with brand/event name/account/announcement access; bottom nav Home, Tiket, Tim, Jadwal, Ranking (5 max; Misi reachable on Home/Team/Schedule, registration/profile via header). Desktop side rail or top nav consistent with routes and labels; no dashboard copy of promo.

**Operations:** sidebar desktop 232–256 px, compact top bar includes role and event context, breadcrumb/detail header. Mobile drawer, stacked summary and responsive card/list rows where table can be represented without losing relationships. Data-intensive tables scroll within labelled container only. Staff/Judge task shells prioritize current event, action/assignment, minimal nav. No global 3D libs in protected route bundle.

### 06.2 Information architecture and deep links

```
Public (/)
  Event details (/event/[slug])
  Missions (/event/[slug]/missions)
  Schedule (/event/[slug]/schedule)
  Leaderboard (/event/[slug]/leaderboard)
  Auth /register, /login, /reset-password, /auth/callback
Participant (/participant)
  /registration, /profile, /ticket, /team, /schedule,
  /missions, /leaderboard, /announcements
Admin (/admin)
  /registrations, /participants, /teams, /missions, /schedules,
  /check-in, /scoring, /leaderboard, /reports, /announcements,
  /event-settings, /staff, /audit
Staff (/staff/check-in, /staff/history)
Judge (/judge, /judge/sessions/[id], /judge/scores/[id], /judge/history)
Optional P1 (/display/[slug]) — not P0
System: 403, 404, recoverable error, server error/session expiry
```

Use exact existing routes rather than creating artificial aliases; if repo route differs, map existing route in phase plan. Preserve deep links/return path validated on server, browser back, refresh and direct access. Auth guards on server and scoped permission. Links use native semantics and anchor labels. Menus only expose relevant actions; absence of a button is not the security boundary. Every screen H1 unique, page title correct, route change focus managed especially keyboard users. Scroll restores where appropriate, not forced always top. Sticky nav cannot hide anchor or focused item. Public nav labels: Tentang, Misi, Agenda, FAQ, Masuk, Daftar (depending state). Keep fewer labels if 320 px.

### 06.3 CTA and event lifecycle matrix (source = PRD/data)

| Event/registration state | Landing main CTA | Participant experience | Rules |
|---|---|---|---|
| Event not published | no real enrollment; safe unavailable page if public route | authorized portal access per PRD | no draft metadata |
| Announced / registration not open | "Lihat informasi acara" + date only if published | "Pendaftaran belum dibuka" | no fake countdown or submit |
| Registration open, capacity admit | "Daftar UNITERA" | "Lanjutkan pendaftaran" or appropriate existing status | server evaluates eligibility/period |
| Full, waitlist allowed | "Daftar ke daftar tunggu" | show waitlist status after authoritative response | never promise spot |
| Full, no registration permitted | "Kuota penuh" explanatory + Masuk | existing registrants can access portal | do not show misleading active primary enrollment |
| Registration closed | "Pendaftaran ditutup" + Masuk | track status/ticket according to state | stale form on server fails gracefully |
| Before event / teams published | information & Masuk | digital pass, team and schedule as published | draft not visible |
| Event live | "Masuk ke portal" + public published agenda | ticket, attendance, next mission, live approved standings | focus on task |
| Event complete / final published | "Lihat hasil" | official result | no fake winner |
| Result revision pending | "Hasil sedang ditinjau" and permitted navigation | truthful review state | no outdated winner as official |
| Archived | official summary if published + safe login/status policy | read only as PRD | no enroll CTA |

Do not use client countdown as eligibility gate. If countdown is included and timestamp valid, update visual local countdown without excessive announcements; completion checks authoritative data. No countdown when dates unset. Timezone explicit per PRD (initial Asia/Jakarta display); times stored/handled as authoritative values.

---

## 07. Promotional site — main creative experience (PUB-HOME /)

### 07.1 Design a first screen that feels like a poster

**Hero goal:** at first glance, employee immediately identifies UNITERA as a one-time internal event, understands excitement and finds registration. Not a design studio selling a service. Use a custom Union logo, brand mark, headline, factual info chip(s) only when published, CTA, static fallback graphic with actual 3D overlay after ready.

Desktop wireframe (1440 reference, 12-col 64 gutter, max 1440):

```
[UNION] UNITERA          Tentang  Misi  Agenda  FAQ           Masuk   [Daftar]
──────────────────────────────────────────────────────────────────────────────
 INTERNAL TEAM-BUILDING                 |            [Union Assembly 3D]
 Keluar dari                            |       four separated modules,
 rutinitas.                             |       matte surfaces, subtle depth
 Jadi satu tim.                         |           [designed background]
 4 tantangan. Satu pengalaman bersama.  |
 [Daftar UNITERA ↗]  Lihat misi ↓        |
 [Tanggal · Venue — only when released] |
─────────────────────────────────────────
     ↓ next section perceptible / photo strip / native scroll
```

Mobile (390 reference, 4 cols; avoid 100vh lock):

```
[UNION] UNITERA                    [Menu]
Internal team-building
Keluar dari
rutinitas.
Jadi satu tim.
[Union Assembly scene / static image 4:3]
Empat tantangan. Satu pengalaman bersama.
[Daftar UNITERA]   [Lihat misi]
[Tanggal/venue if published]
↓
```

CTA always reachable early; on short screen place CTA above graphic or immediately after lead; not below decorative 100vh asset. Desktop heading can overlap art negative space but never legibility. Mobile image and type may overlap only intentionally with measured opaque clear area; key text remains HTML. Do not use tiny uppercase meta stacked everywhere. Header transforms simple, accessible nav menu.

### 07.2 Promotional section plan and visual choreography

| ID | Section / message | Desktop layout | Mobile layout | CTA / content contract |
|---|---|---|---|---|
| H00 | Navigation | slim header scrolled paper/forest neutral; brand mark left, anchors, login/CTA | compact logo, menu, login/CTA as fits | menu keyboard accessible; no hidden enrollment state |
| H01 | Hero / campaign statement | full-width art plane; headline 6–7 cols, object 5–6, typography large; background forest or paper with high contrast; no fake UI badges | same hierarchy, 3D scene responsive; CTA in first meaningful viewport | real event purpose, signup/login correct state |
| H02 | The meaning of UNITERA | paper large type + short paragraph; a documentary photo in cropped rail frame; graphic align on baseline | 1 focal photo; type 36–48, legible line break | "Beda divisi, satu tim." explain team-building in 2–3 sentences |
| H03 | Four missions (teaser) | dark editorial gallery; left sticky mini index (not required to scroll), right stacked 4 chapter cards; one active module, description, max/duration only approved | vertical cards, tap/scroll highlights same module; no horizontal-only route | "Kenali misi" deep link; each mission name, benefit, activity teaser |
| H04 | Human proof / Team connection | one real photo + 1–2 detail crops, statement; asymmetric magazine composition | stacked images with art crop; no auto slideshow | cannot claim past turnout/testimonials; show stock identified or approved images |
| H05 | How it works | three or four clear linked steps in horizontal staggered rail (Daftar → QR → Tim → Hari H); numbered steps meaningful | vertical timeline of same steps, line doesn't obscure reading | clarify approval before QR; team publication; no payment |
| H06 | Event essentials | light simple split: published date/location/schedule/eligibility, registration availability, logistics | stacked accordions/details natural | schedule/venue data only published; help/contact if known |
| H07 | FAQ | light two-column heading/accordion; 5–7 real questions | one column accordion | no invented policies, answer approval, team assignment, QR, closed/waitlist from PRD |
| H08 | Finale / assembly | forest or dark with assembled Object, typography "Beda divisi, satu tim."; citron CTA | same focal assembly in cropped responsive stage with CTA | CTA based state; animation doesn't gate click |
| H09 | Footer | logo, necessary nav/legal/help, official organizer info when provided | stacked links, footer no giant unreadable mark | privacy/terms approved versions; no fake corporate socials |

**Pacing:** Each section visually distinct, not every section a card grid. H02 type and photo, H03 mission cards, H04 documentary montage, H05 linear path, H06 functional facts, H07 accordion, H08 single dramatic object. Limit long-scroll fatigue: no section artificially stretched solely to animate; no mandatory horizontal scrolling or pin for text. One optional pinned 3D visual zone; total pinned narrative ≤ 160vh desktop and ≤ ~100vh additional scroll mobile after testing; default use sticky visual plus native scroll in H03 not long horizontal hijack.

### 07.3 Mission chapter creative specs

Each card: heading large, custom symbol, 1–2 line description, duration and max points once confirmed, accessible link/button "Lihat detail [name]"; no fake play button. Shape behind photo at controlled opacity (graphic not text overlay). Use motif as frame and physical object; avoid photoreal fantasy scenes.

- **Mind Maze:** sky plane, routes/angles around image; statement "Satukan petunjuk." Opening rail advances / stops at right angles; photo reveals mask. Copy describes physical clues, not interactive online game.
- **Build Lab:** terra plane; stacked blocks rising behind photo; statement "Bangun bersama." Animation stacked layers settle with slight overshoot only artwork. Copy describes physical construction according to PRD.
- **Brain Blitz:** citron plane; paired tiles alternate focus; statement "Pikir cepat, bersama." No strobe; text enters sequentially. Copy describes quiz teamwork.
- **Strategy Room:** lilac plane; routes converge, tokens align; statement "Ambil keputusan sebagai tim." Copy summarizes resource allocation.
- Cards maintain uniform content order but different visual compositions. Cross-card transitions may share Union Object module. On mobile, each card has fixed aspect art (4:3 or 5:4), no hover-only hidden content. If expand inline, keep height stable when possible; use accessible detail dialog or proper route; no modal auto open on scroll.

### 07.4 Public details pages

PUB-EVENT: condensed editorial masthead, published event name/context, eligibility, date/venue/rules, registration details. Page section links; important information not hidden in animation. Unrecognized slug = safe 404.

PUB-MISSIONS: dedicated grid/stack of all four missions, full rules approved, time/max score, tools/instructions where safe. Use each art system and accessible detail links. Public cannot enter actual game or score. No hidden rules generated.

PUB-SCHED: timeline/list grouped phases/zone/date + timezone, no private roster. "Jadwal belum diumumkan" state with next action. Anchor links, expand session details only permitted public details. Responsive list not cramped calendar.

PUB-RANK: clear provisional/final/review status + last updated; scoreboard editorial masthead, table with rank/nama tim/poin/misi resmi /4; unranked section; data from authorized publication. First 3 ranks may use differentiated visual size only when accurate; ties match official rank; maintain table equivalence. No fake podium before publication. Poll only per PRD and update without shifting focus. Final hero not imply event result unless authoritative final snapshot.

---

## 08. Authentication and onboarding / Participant portal

### 08.1 Auth family layout

Desktop split not cookie-cutter: left ~40–44% forest art panel with Union module/one photographic detail and compact statement; right 56–60% chalk focused form max 480. Use recognizable wordmark and helpful context, no promo page repeated. Mobile top header + small static/brief animated brand strip; form prioritized and scroll normal. Keep signup stepper visible but not sticky if covers inputs; use step label "Langkah 2 dari 4 · Verifikasi email".

| ID / route | Structure & content | Primary behavior / acceptance | Motion |
|---|---|---|---|
| AUTH-SIGNUP /register Account | heading, company email, password, confirm, helper/visible requirements, login link | submit account, show real status validation; no auto approval; allow password manager/paste | M21 slide/mask panel once; focus form; M11 button |
| AUTH-VERIFY /register Verify | step label, exact masked/appropriate destination, instructions, resend timer, alternate flow/support | cooldown and server resend result; no mock delivery; verified only proceeds | M22 gentle step transition; timer no animation churn |
| AUTH-FORM /register Details | verified email read-only, name, employee ID string, department select, WA, area/preference optional, next/back | required validation, preserve permitted data, duplicate/period/stale errors; no mandatory unrelated fields | M22; errors M15 immediate |
| AUTH-REVIEW /register Review | grouped details, edit links, consent + terms version link, submit | idempotent request and pending success tracking ID, real response; focus success, portal CTA | M23 confirmation only after persistence |
| AUTH-LOGIN /login | email/pass, show/hide, forgot, daftar; safe return path | actual auth and authorized redirect; generic failure; no role demo selector | M21; M15 error; transition doesn't block typing |
| AUTH-RESET /reset-password & /auth/callback | request or new password as applicable, expired/invalid state, safe route | real Auth behavior; no token shown; rate-limit and verify; no leakage | M11/M15 only |

Forms: use visible labels, never placeholder-only; error summary + inline with aria-describedby links; validate server and client consistently, inputmode tel for WA, text ID preserves zero; long name wrap; consent confirmation not implied. Progress step actual authoritative stage, not decorative. Browser back deterministic, save/reload only permitted data; never store password or QR in localStorage/log. Async button width fixed, label "Mengirim…" and busy semantics; show result after server. Focus invalid summary on submit errors; focus heading on step changes, keep fields state from approved flow. Password reveal accessible label/pressed state and autocomplete.

### 08.2 Participant home — pocket event command

Desktop: two-column content (left 7-col status + next activity, right 5-col pass/team). Mobile order is driven by lifecycle, not static decoration. Header "Halo, [nama]" only authorized, status + next action first. If checked in, next mission first; if approved without check-in, View ticket first; if pending, status first.

```
[UNITERA]                     [Pengumuman] [Profil]
Halo, [Nama]                 [Status berlabel]
[Contextual action panel: complete form / review / ticket / next mission]
[EVENT PASS shortcut]   [Team card (published only)]
[Next mission — time / zone / published version]
[Progres misi: 2 dari 4 nilai resmi] [Lihat hasil]
[Announcements or empty]
[Home | Tiket | Tim | Jadwal | Ranking]  (mobile)
```

Team/mission visuals use small cut-out module/stripe on edge, editorial color plate when prominent; do not place 3D canvases in every card. Portal dark hero small/optional high contrast, most content paper/chalk. Team reveal can use same Union Assembly 2D motion for 0.65–0.9 s only on first authorized publication, skip on repeated navigation. Never delay roster or QR to finish animation.

### 08.3 Participant state priority

| State | Home priority | Pass/Team/mission UI |
|---|---|---|
| Email verification needed | verified-email task | no active ticket or team |
| Form incomplete | continue registration | no ticket |
| Pending | "Panitia sedang memeriksa pendaftaranmu" + tracking ID/detail | no ticket/roster; status calm |
| Waitlisted | "Kamu masuk daftar tunggu" + status detail | no active ticket or placeholder QR; no promise |
| Rejected / Cancelled | truthful safe reason + help permitted | QR hidden, no inaccessible action that implies eligibility |
| Approved; team not published | active pass action, team pending explanatory panel | QR visible active owner; no draft team |
| Team published; schedule unavailable | team detail + ticket | schedule pending; no fake session |
| Before arrival schedule published | ticket + upcoming schedule | next mission by published data |
| Checked-in | confirmed timestamp + next mission | ticket visible only according to PRD; no animated scan overlay |
| Awaiting score/partial | progress official only; labels "Menunggu nilai" | no unofficial points counted |
| Final published | result card and official status | optional one-shot celebration, no invented rank |
| Revision pending | review notice replaces final claim | old result not represented as current official |
| Error/offline/stale/session expired | clear retry/login/reload + contextual fallback | no cached fake ticket or attendance; protect credentials |

### 08.4 Every participant route

| ID / Route | Layout & hierarchy | Interaction & states | Motion |
|---|---|---|---|
| P-HOME /participant | header, context action, pass, team, next mission, progress, announcement | responsive lifecycle priority table above | M24 entrance ≤4 items |
| P-REG /participant/registration | tracking ID, application status, timestamps, safe decision detail, allowed action | continue/cancel eligible only, cancel confirm, waitlist explanation | M25 status change only from backend |
| P-PROFILE /participant/profile | account + personal details, editable allowed fields, help/logout | correction controlled; save server, form errors, preserve values | M11/M15/M19 |
| P-TICKET /participant/ticket | hero pass, name, number, event, QR, published team, attendance | active QR owner-only; invalid/revoked no QR, retry on error, brightness-safe layout, manual ticket number | M26 ticket entry on first view; QR region static |
| P-TEAM /participant/team | team mark/name, leader label, members names/depts, team size and published status | no invitation/create/swap; waiting and locked states accurate; no private contacts | M27 one-time team reveal |
| P-SCHEDULE /participant/schedule | highlighted next session, list 4 rows grouped time/zone, revision notice | published only, timezone; not yet announced; no automatic fake clock | M28 rail progress / row highlight when actual next changes |
| P-MISSIONS /participant/missions | mission cards, duration/zone, outcome, official score, total/progress | awaiting/complete/DNS/DQ distinct; data only, no scoring controls | M29 progress update |
| P-RANK /participant/leaderboard | status/time, team standings, own team highlight, official counts | shared rank/unranked; refresh stable; partial vs final distinct | M30 short FLIP if reorder real and idle |
| P-ANN /participant/announcements | prioritized published items with time, heading, body | expand/read, no private audience/draft, empty | M17 accordion |
| P-system | auth expiry, no access, offline, unexpected error | safe recovery no leakage | no decorative animation |

### 08.5 Digital pass specification (hero object, not SaaS card)

Desktop 440–520 px width; mobile max container minus margins (320 screen 16 px gutters). Ticket top forest with wordmark, two-line event name then attendee (minimal identity), ticket number and state. Mid chalk panel with QR in dedicated pure white square plus text label "Tunjukkan QR ini kepada petugas." Team if published + status below. Tear-line/perforation motif purely decorative with aria-hidden. Use original 2D Union stripe away from QR. QR quiet zone per encoder/scanner requirements, recommended ≥4 modules; do not put logo/art within QR or invert. QR displayed stable, crisp no blur/transform/opacity, white backing, scalable integer/aligned pixels; test 220–280 px depending mobile viewport, low brightness, actual device and camera. No token in URL/analytics/localStorage/DOM attributes unnecessarily or third-party QR service. Optional ticket number copy only if allowed; manual fallback exact number. "Hadir" appears after server timestamp, not after camera opened. Revoked/invalid unmount QR immediately; status text clear. No screenshot prevention fiction; treat QR as credential. Animation M26 affects ticket wrapper; QR content remains readable/scan-ready from first paint; disable entry transform in gate mode if instability. 

---

## 09. Operations UI — all admin, staff, judge, system screens

### 09.1 Ops shell and design

Admin must feel like operational backstage of same event, not generic SaaS demo and not marketing. Forest sidebar with Union mark and selected route in light/citron strip when contrast permits. Main Chalk/Paper, thin stroke fields, Source Sans 3, tables dense but with enough row height. One primary task per header e.g. "Tinjau pendaftaran" or "Generate draf tim", avoid every panel being dashboard KPI. Navigation groups: Ringkasan; Peserta (Pendaftaran, Peserta, Tim); Pelaksanaan (Misi, Jadwal, Kehadiran, Penilaian, Klasemen); Komunikasi (Pengumuman); Pengelolaan (Laporan, Pengaturan, Staf, Audit). Only permitted menu. No permission self-selection. Data context header: event status, current approved snapshot, role only if meaningful. No decorative mega heading, parallax, cursor effect, count-up at every render.

### 09.2 Admin screens (P0)

| ID / Route | Screen hierarchy / distinctive layout | Behavior, validation, error/recovery | Motion |
|---|---|---|---|
| ADM-OV /admin | header/event context; compact KPI approved/capacity, pending, team readiness, attendance; registration trend & readiness; latest queue/action queue | numbers real, denominators/units, click metric to filtered route; empty/unknown, scoped data | M31 KPI once no fake count; stable chart |
| ADM-REG /admin/registrations | toolbar search name/ID/dept, status, sort; tabs pending/review/waitlist/all; table + detail panel with eligibility | approve eligibility confirmation; capacity atomic server; full → authoritative waitlist, reject reason, FIFO promotion, revoke/cancel allowed; stale conflict reload, no blind bulk approve | M18 drawer, M19 state feedback |
| ADM-PPL /admin/participants | approved roster; filters dept/team/attendance; row detail + scoped export | authorized corrections only, no private raw secrets; distinguish registered vs approved; counts consistent | M18/M19 |
| ADM-TEAM /admin/teams | top eligibility pool, method, min/max, warning; Generate Draft; preview roster list/grid + department distribution; controls for move/swap/captain; publish/lock stages | balanced/random preset; validation exact coverage, duplicates, feasibility; draf stale and publish conflicts; keyboard/button alternatives to drag, no auto publish/regenerate published | M32 roster transition; keep focus |
| ADM-MISSION /admin/missions | four mission rows with identity mini swatch, rubric, zone, max, duration, lock status; detail editor | sums/max validated against PRD; Brain Blitz correct-count rule; config locked when required; error local | M18/M15 |
| ADM-SCHED /admin/schedules | calendar/list + filters batch/round/zone; desktop optional grid with time labels; generation preview; conflicts/readiness; publish panel | validate overlaps team/judge/zone/capacity and complete; movable assignments have accessible alternative; show changed revision with explainability | M32 controlled list update; no timeline animation while editing |
| ADM-ATT /admin/check-in | compact counts/status + authorized scan shortcut, table timestamp/method/attendance, exception details | unique presence counts; correction requires allowed reason and audit; duplicate no new count; safe errors | M19 |
| ADM-SCORE /admin/scoring | status by mission/team matrix with text, judge assignment, progress/eligibility, detail & revision | draft vs finalized; reopen/reassign allowed with reason, DNS/DQ controlled, no admin impersonation/direct blind score change; stale protection | M18/M19 |
| ADM-RANK /admin/leaderboard | provisional preview, completion checklist, blocked outcome count, official rank table, final/revision actions | missing outcomes blocks final; shared ties (total then Maze then shared); publish snapshot confirmation, reopen reason, current revision state | M33 real publication change, no premature celebration |
| ADM-REPORT /admin/reports | report type, filters, field scope, generated row count preview, CSV/XLSX actions | only scoped export in backend, audit; explicit error and retry, no raw QR; don't show fake "downloaded" state | M11/M19 |
| ADM-ANN /admin/announcements | table of draft/published, audience/date, form and preview | save draft; publish explicitly with audience confirmation; preserve revision; no automated email/WA promise | M18/M19 |
| ADM-SET /admin/event-settings | grouped sections basic info, approved data, time/capacity/team/rules, branding/content, publish/close/archive action | constraint checks existing data, critical confirmation, controlled changes; no demo official dates; do not make arbitrary theme editor beyond PRD | M15/M19 |
| ADM-STAFF /admin/staff | roles/scopes, invited/active/disabled, assignment reference, details | invite/resend/disable permitted, expired/error states, no self-elevation; permission server | M18/M19 |
| ADM-AUDIT /admin/audit | filters time/actor/action/role and read-only safe reference, reason | authorized scoped records/empty; no token/password/PII dump; pagination/download if allowed | no decoration, M11 retry |

Admin table contract: semantic table header and `aria-sort`, keyboard action labels identify row; 20–25 server paginated as proposed PRD; stable column widths (name wrap max reasonable, long IDs display/copy when safe), robust empty state with filter reset, sticky header if useful, no arbitrary client sort implying official rank. Date/time locale explicit, numbers tabular. Detail drawer on wide (420–560px) or mobile full screen dialog/route, focus trap/restore. Destructive/irreversible confirmation dialog clearly action, impact, affected record, reason where required and Cancel safe default; don't use animated bounce. No granting elevated capabilities to ordinary role through hidden custom route. Loading skeleton matches real rows; don't render fake values while loading. Error message next to action and toast only supplementary. When stale, don't overwrite unsaved edits; prompt re-review, server revalidate.

### 09.3 Registration staff

**STAFF-SCAN /staff/check-in**: mobile-first for venue, current event and gate context, large clear mode toggle "Pindai QR" / "Cari manual", camera view 4:3 or appropriate, high contrast white corner guides no strobe, permission request only deliberate tap. Result dock below camera: status (valid/invalid/revoked/duplicate), minimal identity, first attendance if existing, explicit confirm button when eligible and server confirmation. While result visible pause scanning; button "Pindai berikutnya" resets scan state only. If camera denied/not supported, clear manual option with precise reference. Never record video. Connection error means "Belum bisa memastikan kehadiran", not green success. Invalid token shows no private data. Scan resolve ≠ check-in. No motion around camera/QR, no autoplay audio, optional controlled signal only if authorized/needed; primary indication text/icon not just color. Distinguish initial, requesting permission, scanning, resolving, eligible, already present, invalid, revoked, confirm in progress, confirmed, error/offline. Duplicate keeps first timestamp and total unchanged. Use large buttons 48–56px and safe area.

**STAFF-HIST /staff/history**: scoped authorized history, timestamp, method/status, refresh/pagination; no unrelated roster or correction authority. Data stable for shift work. M19 local state change <=200ms. Visual integrity and low latency above entertainment.

Wireframe:
```
[UNITERA] Check-in  · [Event/gate]
[Pindai QR | Cari manual]
[Static camera/viewfinder or manual field]
[Text status + minimal identity / duplicate / invalid]
[Konfirmasi kehadiran]     (only when eligible)
[Pindai berikutnya]        (when result handled)
[Riwayat terbatas]
```

### 09.4 Judge portal

**J-HOME /judge:** assigned sessions list; current session emphasized if data supports, mission/zone/time, assigned team count and status. Empty "Belum ada penugasan"; cannot see other judges' scores. 48px CTA "Buka sesi".

**J-SESSION /judge/sessions/[id]:** event/mission/zone/time, rubric summary, authorized team list, eligibility/outcome; select team, start/finish per domain rules, block if ineligible; no fabricated timer or eligibility. Visually compact colored mission band (text always contrast), no 3D.

**J-SCORE /judge/scores/[id]:** fixed header mission + team + state/version, criterion labels/help/max and integer inputs. Give live preview total with explicit "Pratinjau" not finalized; zero valid, blank incomplete; range validation and numeric inputmode; no slider-only entry. Brain Blitz exactly correct count 0–20, server computes ×5. Save draft retains values; finalize dialog summarizes all values/current team and states final locked, reason when reopened or admin-initiated revision. CTA "Finalisasi nilai" only eligible/complete; server authoritative and concurrency guarded. On stale reload/review, never overwrite draft silently; final read-only. No role-based fabricated scoring ability.

**J-HIST /judge/history:** own finalized/draft/revision records as allowed, mission/team/time/version, read-only detail, review reason where allowed, no hidden reopen. Empty or load failed state. M11/M15/M19 for local control feedback; total preview updates immediately (no animated rolling digit while scoring).

### 09.5 Optional P1 and system states

LIVE /display/[slug] only if P1 separately approved: 16:9 stage display, huge readable team rank/score, next mission and announcement, provisional/final text always visible, no personal participant data, controlled optional rotation and freeze/pause, accessible non-autoplay alternative. Not part of P0 deliverable.

SYS-403/404/500: Union mark, short message and safe action (“Kembali”, “Masuk kembali”, “Coba lagi”); don't disclose private page existence. Server error reference only when safe. Offline: show network status and retry; no full offline sync implication. Auth expiry: explain login again and navigate safely; preserve only permitted unsaved data, not secrets. Loading: stable skeleton, no 3D shimmer, no forced splash. Empty = cause + next action, no fake metric. Auth and ops errors no shake or confetti.

---

## 10. Motion design language — movement has meaning

**Motion metaphor:** separated units → orientation → connection → momentum → shared completion. Three.js visualizes assembly; GSAP choreographs scroll/story/complex sequences; CSS transitions cover small interaction feedback. Do NOT add multiple JavaScript animation systems to fight over same DOM transforms. All motion must be interruptible, respect `prefers-reduced-motion`, and reveal final state even if JS/WebGL fails.

### 10.1 Motion grammar

| Verb | Meaning | Visual behavior | Where used |
|---|---|---|---|
| Reveal | discover new context | mask/clip on graphic or short translate + opacity | headline, photo, mission chapter |
| Connect | relationships / team | lines/arms align toward common anchor | hero assembly, how-it-works rail, team reveal |
| Settle | completion / confidence | fast movement then gentle deceleration, small overshoot only art | module settle, success gesture |
| Switch | active context changes | crossfade/translation within same space | mission selection, tab, step |
| Respond | immediate user action | local scale/label/focus feedback, no layout shift | button/card/input/cursor |
| Confirm | authoritative status | concise icon/text change, subtle one-shot | approved, saved, attendance/final |
| Rest | task focus | stable content, minimal movement | QR, judge form, admin table, errors |

Timing tiers: **instant** semantic response/focus/error, **micro 80–200ms** actions, **standard 220–360ms** accordions/sheets/step transitions, **expression 420–800ms** editorial reveals, **narrative 900–1450ms** one hero intro or artwork assembly. Continuous scrub mapped to actual scroll, not fixed time. UI feedback begins immediately; animation cannot block click, typing, focus or navigation. Animation duration is different from server response time; no forced fake delay. Do not animate every item on every route.

### 10.2 Curve design & tokens (required exact initial values)

CSS cubic-bezier(x1, y1, x2, y2): x = input time, y = progress. Control points x in [0,1]. Values below are chosen as a design system, not copied/matched from reference videos. Use same 4 control points for CSS and GSAP CustomEase when parity matters; GSAP built-in names are alternatives only where specified (not numeric equivalents).

| Curve ID | Cubic Bézier | Character and purpose | GSAP |
|---|---|---|---|
| E0 linear | (0,0,1,1) | exact mapping; scroll scrub/time indicator; no overshoot | none |
| E1 engage | (.18,.72,.30,1) | quick start, long gentle release; hover, press return, card | unitera.engage |
| E2 standard | (.22,.70,.25,1) | smooth deceleration; panel, labels, non-narrative entrance | unitera.standard |
| E3 reveal | (.16,1,.30,1) | swift editorial reveal with confident finish | unitera.reveal |
| E4 exit | (.45,0,.80,.30) | accelerates out; exit shorter than entry | unitera.exit |
| E5 travel | (.65,0,.35,1) | symmetric slow–fast–slow for spatial transitions/assembly | unitera.travel |
| E6 settle | (.20,.80,.26,1.08) | tiny overshoot, then rest; artwork ONLY | unitera.settle |
| E7 precise | (.33,0,.20,1) | balanced controlled update, progress without overshoot | unitera.precise |
| E8 calm | (.25,.10,.25,1) | low-intensity fade, operational actions | unitera.calm |

E6 y2>1 intentionally permits slight overshoot; never apply to score, QR, form fields, accessible scroll/focus, opacity or content position that must stay in bounds. Avoid elastic/bounce in normal UI. Use CSS easing tokens or GSAP CustomEase as appropriate, not arbitrary `ease-in-out` everywhere. `ease: "none"` for scrub progress; use scrub lag as smoothing, not apply another time-ease to whole scroll. Local spatial interpolation may use E5 separately for a module phase, not the entire scroll timeline. For motion needing actual spring, use physically interpretable critically/near-critically damped response in art only; avoid adding library merely for spring. Example conceptual normalized spring: damping ratio ζ=0.85, natural frequency ωn≈13 rad/s, effective settle ~0.4–0.6s; clamp translation/rotation. Never combine high overshoot with text.

```css
:root{
  --ease-linear:cubic-bezier(0,0,1,1);
  --ease-engage:cubic-bezier(.18,.72,.30,1);
  --ease-standard:cubic-bezier(.22,.70,.25,1);
  --ease-reveal:cubic-bezier(.16,1,.30,1);
  --ease-exit:cubic-bezier(.45,0,.80,.30);
  --ease-travel:cubic-bezier(.65,0,.35,1);
  --ease-settle:cubic-bezier(.20,.80,.26,1.08);
  --ease-precise:cubic-bezier(.33,0,.20,1);
  --ease-calm:cubic-bezier(.25,.10,.25,1);
  --dur-instant:0ms; --dur-press:100ms; --dur-micro:160ms;
  --dur-control:200ms; --dur-panel:280ms; --dur-step:320ms;
  --dur-reveal:550ms; --dur-art:750ms; --dur-hero:1250ms;
  --stagger-small:40ms; --stagger-card:70ms; --stagger-line:90ms;
}
```

**Curve QA:** Verify rendered animations against ease visualizer / code, no abrupt end/reversal. Test at 0.25× playback using dev timeline. If an action looks sluggish, shorten duration before changing curve. No CSS transition:all; list properties. Set `overwrite:"auto"` where competing tweens target same animatable property, kill interrupted sequences. Exit/close shorter (160–200ms) than entry (240–320ms); control focus immediate.

### 10.3 Spatial movement, depth and choreography tokens

| Parameter | Promo desktop | Promo mobile | Portal/ops |
|---|---:|---:|---:|
| Text reveal Y | 20–32px or line mask yPercent=100 | 12–24px or same line mask | 6–12px portal; 0–6px ops |
| Art reveal | 24–48px, 0.97→1 | 18–30px, .97→1 | 0–10px or none |
| Scroll parallax | layer A ±6%, B ±10%, C ≤14% | ±4%, ±7%, ≤10% | none |
| Hover image scale | 1.035–1.055 | press 1.01–1.025 | ≤1.02 or none |
| Card tilt | max ±3° (promo select only) | touch 0–2° / selection state | none |
| Magnetic CTA visual pull | max 6px x/y, container hit-box stable | press scale .98, no magnetic | none |
| Cursor ring follow | 18–24px default enhancement, label 64–80px target; lag ~90–140ms | native pointer; tap pulse / emphasis on relevant art | none |
| 3D pointer parallax | orbit yaw ±6°, pitch ±4° | touch-select/limited tilt ±3°; no device sensor by default | none |
| Neutral settle | < 1.08 visual scale on art | same meaning ≤1.05 | no overshoot |

Use outer hitbox stable, animate inner visual layer only. Avoid expensive animated box-shadow/filter/blur/mask over whole viewport; prefer transform/opacity, CSS mask on small art only and profile. Clip parallax inside wrapper. Keep primary text, controls, QR static relative to layout. Avoid tab order changes during animation; animation does not remove accessible elements. For text reveal, split visual lines/words only when needed; screen reader hears semantic heading once, visual duplicates aria-hidden, no text hidden if no JS. Font loads/reflow require re-split/resize cleanup. No character-by-character animation for paragraph copy.

---

## 11. Promotional motion choreography / timeline contracts

### 11.1 Hero entry (M01–M04) — no artificial loading splash

Timeline begins after **client hydration and readiness of essential text**, not a fake loader and not waiting for 3D model. SSR displays headline/CTA/poster final; enhancement may briefly set visual transforms only where ready (avoid visible flash; accessible text always present). On revisit/back or reduced motion: skip/shorten to final. Hero optional first-visit only per page load; do not persist tracking personal data.

| Time from enhancement | Visual | GSAP/CSS target | Curve |
|---:|---|---|---|
| t=0 | native page, logo/headline/CTA available; background and poster stable dimensions | no mandatory preloader | — |
| 0–300ms | nav foundation and small metadata appear subtly | opacity .7→1, y 4→0 | E2 |
| 50–650ms | large headline revealed by line mask; each line starts 70–90ms apart | visual line yPercent=105→0; no letter scramble | E3 |
| 180–780ms | primary art appears with soft offset, scale .97→1; posterior visual same crop | art transform+opacity | E3 |
| 320–720ms | lead and supporting factual line short reveal | y 12→0, opacity | E2 |
| 400–750ms | CTA wrapper micro fade or underline sweep; interactive from SSR | decoration only; no disabled | E1 |
| 500–1250ms | four modules make initial orientation settle if renderer ready; otherwise static art | rotation/translation relative authored pose | E5 then E6 |
| ≤1450ms | resting composition, all layout stable | no eternal loader | — |

**Distinct kinetic text:** headline lines move out of clipped line windows like poster strips; split by semantic line, stagger no more than 3. Optional word split for H02 statement (2–4 words) with mask and alternate offset, NOT glitch/hacker shuffle. H02 statement can change visual emphasis from muted to strong using overlay reveal on a few words, base text already passes contrast. No low-contrast "unfilled" paragraph. Large graphic title on H08 can use a single horizontal displacement/clip reveal, not a repeat identical fade on every section.

### 11.2 Section-by-section choreography (IDs define implementation tickets)

| ID | Trigger / target | Start → End / choreography | Time / curve | Mobile parity / reduced |
|---|---|---|---|---|
| M01 H00 Nav | first render; scroll >24–48 px | border/surface state change, logo stays aligned; mobile menu expand | 160–200ms E2, state threshold | same; reduced immediate; never hide focused nav |
| M02 H01 Hero title | hydration ready, once | line mask reveal yPercent 105→0, stagger 80ms, 2–3 lines | 550–650ms E3 | same line-mask at fitted type, reduced final |
| M03 H01 Art | initial load | poster art y 24→0 scale .97→1; crossfade canvas only once first frame valid | 650–750ms E3, crossfade 180ms E2 | same; fallback poster remains |
| M04 H01 Lead/CTA | hero timeline | short reveal y12 and accent underline; stable hit box | 350–400ms E1/E2 | same; CTA always actionable |
| M05 H02 Manifesto scroll | top 85% viewport, once | emphasis mask on 1–2 key words; body already readable; photo from inset crop to final | 500–650ms E3; stagger 70ms | same composition, avoid horizontal overflow; reduced none |
| M06 H02/H04 Photo parallax | section top bottom → bottom top | graphic/photo layer yPercent -6→6, optional background -3→3 | scrub .45–.7s lag, E0 | y -4→4; same effect; reduced static |
| M07 H03 Mission index | chapter crosses center 55% or explicit tap | active card marker translates; sample palette panel crossfade; actual text stays | 240–320ms E2 | vertical list triggers same state; tap links work; reduced instant |
| M08 H03 Mission card | top 85% or selection | art mask + layer offset 24→0; 4 distinct module gestures below | 480–650ms E3, artwork settles E6 | mobile same gesture with smaller distance; reduced static |
| M09 H03/H08 Union 3D | scroll normalized timeline; see §12 | separated → mission orientation → convergence → assembled | progress-driven E0, per-segment E5, scrub .5–.8 | same narrative chapters/poses, lower DPR/geometry where needed; 2D fallback |
| M10 H04/H05 | photo strip and progress rail entering viewport | 1–3 photos reveal alternate clip directions; line connector scaleY/X .05→1; 4 steps appear sequential | 500–650ms E3, steps 65ms stagger | vertical rail same logical sequence; reduced static |
| M11 CTA/button base | hover/press/focus/action | 1→.98 pressed return; icon shift ≤3 px; optional underline/panel background opacity | feedback starts <100ms, 100–160ms E1 | tap state not hover, keyboard focus ring; reduced color only |
| M12 Promo card hover | fine pointer or tap focus | image scale 1→1.045, arrow travel 3, card inner tilt ±3°; frame stays | 180–240ms E1/E2; pointer drift damped | press/tap toggles visual active; link available; reduced no tilt |
| M13 Creative cursor | fine pointer in designated art region only | trailing ring follows; "Lihat misi" label over clickable art if needed; no native pointer removal globally | 100–140ms damped quickTo; enter/exit 140ms E1 | target highlight/tap ripple alternative; no fake desktop cursor UI |
| M14 H06 Essentials | viewport entry only | small number/line reveal and factual blocks | 350–450ms E2 | no count-up fake capacity, reduced immediate |
| M15 Validation | focus/blur/submit error | instant red semantic border/helper with icon, output announces once | 0–120ms E2 | same, no shake |
| M16 H08 Finale | chapter enter/scroll convergence | assembly locks, final headline mask, CTA decoration follows | 650–900ms E5/E3; max once | same pose and cue; reduced assembled poster + CTA |
| M17 Accordion/FAQ | user open/close | native accessible disclosure or primitive; answer fade 0→1, indicator rotate 90/180°, container expands naturally | 200–280ms E2; close 160ms E4 | same, keyboard, reduced instant |
| M18 Dialog/drawer | explicit open/close | overlay opacity, panel y/x 12–24→0 and opacity; keep focus/trap | open 260ms E2; close 160–180 E4 | mobile bottom sheet or full screen; reduced immediate |
| M19 Async feedback | server response | label/status/icon fade 0.7→1; toast non-blocking; stable row | 120–180ms E1 | same; actual text first; reduced immediate |
| M20 Route transition | explicit navigation | optional incoming local wrapper fade y 8→0; don't delay actual navigation or blank screen | 180–240ms E2; small ops 120–160 | same; browser back stable; reduced none |

### 11.3 Distinct mission card animations (M08 subtypes)

- Maze: instead of animating expensive stroke of large path per frame, use 3 short rail segments translating/revealing sequentially along authored 90° route. offsets 16px→0; 70ms stagger; 500ms E3. Photo mask follows last segment. In active chapter, indicator line static once settled.
- Build: 3–4 solid tiles y -32/-20→0; stagger 75ms; 520ms E3, final art-only E6 settle; no bounce on text. Image remains legible and not displaced from reading.
- Blitz: two pairs of blocks scaleX/translate around fixed pivot; flip-like reveal via plane transform 20° max, 2-step 180ms+220ms; no flashing or full inversion. Text line once; reduce time if distraction.
- Strategy: 2–3 vector shapes converge from x +/-24, rotation +/-8°→0; 620ms E5. Reveal final convergence motif under photo; caption static.
- Hover variants share M12. On mobile art animation triggered by same intersection or explicit selection, not auto-play loops. If touch opens link immediately, don't require first tap for hover. Keyboard focus visual equivalent without cursor dependency.

### 11.4 Parallax, cursor and controlled marquee rules

**Parallax:** at most 2–3 decorative layers per scene; native scroll; no scroll listener setting React state every frame. ScrollTrigger drives values; one timeline per section/art group. Crop using overflow clip/hidden inside art wrapper; never crop focus outline. No parallax on body text, form, nav, pass/QR. Use CSS-only static fallback when motion unavailable.

**Cursor:** system cursor remains for default browsing, forms, editable, links, keyboard, coarse pointer. Optional enhancement ring only beside/over explicit promo graphic targets. Render decoration `pointer-events:none; aria-hidden`; hide on blur/leave/scroll rapid, touch or reduced motion; actual button/anchor accessible. If native cursor remains too visually busy, hide native only within nonessential decorative art, never on actionable target, after testing. Follow target with GSAP quickTo using cached geometry/client coords; clamp to valid stage, no getBoundingClientRect every frame, no focus tracking. On mobile replace by touch-down pulse/active module emphasis (same task/outcome), no permanent fake cursor. Do not consume normal scroll/tap gestures; touch-action:pan-y, optional drag only clearly designated art region with alternatives. No device orientation permission unless separately requested.

**Marquee optional:** only if used for decorative repeat “Beda divisi, satu tim.” not critical information; single short pass or controlled scroll-linked horizontal movement, no continuous rapid reverse with velocity by default. Mark duplication aria-hidden, original text once. If autoplay >5s provide visible pause/stop, pause on focus/offscreen, reduced static. No mandatory marquee section, no endless scroll trap.

### 11.5 Portal and ops motion catalog (M21–M33)

| ID | Event | Motion spec | Acceptance |
|---|---|---|---|
| M21 Auth entry | first route visit | brand strip local y 8→0 & opacity, form stable | 280–320ms E2, no text input freeze |
| M22 Auth step | verified/next/back step | pane local x ±12→0 + opacity, step rail scaleX visually | 240–320ms E2; backward direction reversed; focus heading, no hidden old fields |
| M23 Submit success | persisted PENDING | icon/mark reveal then text and ID remain, optional one short line join | 300–420ms E3; no confetti or approved wording |
| M24 Participant home | route entry | only 2–4 top items opacity/y 8→0, 40ms stagger | total <400ms; repeated visits minimal, no loading shimmer unless real fetch |
| M25 Application status | authoritative state update | badge and next action crossfade stable box | 160–220ms E2; accessible live status, QR not shown until authorized |
| M26 Ticket | first eligible view | decorative header rail slides in 6–12px, pass corner unfolds opacity only | 300–420ms E2; QR region never transforms; scan ready |
| M27 Team reveal | first published roster view | four 2D modules assemble behind logo + name, roster stays readable | 650–900ms E5→E6 art only; skip repeat/fail, no fake team |
| M28 Schedule | authoritative next session | active marker shifts to new row, highlight opacity | 200–260ms E7; no timer if unknown, no changing layout |
| M29 Mission progress | official score finalized | progress fill transforms; number final immediate, optional 180–250ms tabular visual interpolation if clear | E7, no overshoot; no client estimated official score |
| M30 Ranking reorder | new authorized ordering | GSAP Flip or compatible layout transform on ≤10 visible rows only when not focused/editing | 240–360ms E7; skip large/table reorder or screen reader focus; stable keys; exact resulting rank |
| M31 Admin KPI | initial/real result update | subtle opacity and graph draw only on load; real number text stays | 160–240ms E2; no random count-up |
| M32 Team/schedule list | committed change | highlight affected row/card, optional Flip on same contained list | 200–280ms E7; preserve focus/scroll; no movement before server confirms |
| M33 Final publication | snapshot status changed | status/published result mark light reveal and brief Union motif, optional public celebration | 480–700ms E3, admin 180ms E2; final only server, skip repeat/reduced |

**Micro interaction checklist:** keyboard focus no transition delay; icon 20px inside 44px target; hover not state synonym; active/disabled/pressed/focus all defined; 100ms initial press feedback; skeleton static under reduced; no toast-only errors or success; stop loop on unmount/offscreen.

---

## 12. Three.js signature interaction — technical and art specification

### 12.1 Design scope and rendering plan

- One WebGLRenderer/canvas for promotional page or specific story stage; no renderer per card. Core experience **one Union Assembly** (four modules) with original procedural geometry. Use plain Three.js inside client leaf; optional React Three Fiber only after explicit approved stack change or if existing dependency; don't install both abstraction systems for the same effect.
- Prefer geometry from vector path/rounded L-shape, `Shape` + `ExtrudeGeometry` or simple merged box-like components, centered local pivots. Four distinct visual materials (sky, terra, citron, lilac) with roughness ~0.55–0.75, metalness 0–0.08. Consistent geometry scale e.g. base outer span 1.1 world units; depth .22–.32; bevel .025–.04, 2–3 segments, recenter geometry; units measured from reference design. Avoid intersecting faces or z-fighting at assembly. All four pieces may have shared geometry rotated in Z; additional mission patterns as light vector decals or separate silhouette features when justified. Initial visual design not collision physics.
- Camera: OrthographicCamera preferred for editorial object and framing stability, or perspective fov ~34° if depth desired. Object center at origin. Camera baseline (3.0,2.5,5.5) lookAt origin (proposal), object fit using bounds actual aspect and safe region. Isometric-ish but not rigid template. Fixed symmetric stage consistent across breakpoints; on mobile camera fit uses narrower safe area rather than cropping modules. Soft hemisphere/ambient + one directional key and optional low-cost contact shadow; no realtime shadow maps initially on mobile; if needed, baked shadow/decorative CSS plane.
- Use transparent renderer layered over static poster or matching background; fallback static graphic visible until first successful frame. Reserve stage width/height via CSS aspect-ratio (desktop 6:5 or 4:3; mobile 4:3), cover without layout shift.
- Initial object silhouette recognizable. Task goal CTA always HTML. Canvas decorative `aria-hidden=true` if all content represented in HTML; if interactive selection is meaningful, provide separate semantic buttons/list with labels and selected state, same effect, not relying on inaccessible mesh hit-testing. Canvas no mandatory keyboard capture; no autoplay audio.
- Asset budget original procedural geometry no downloaded models, textures none/minimal; optional compressed GLB only if visual design requires and license verified. Draw calls initial ≤20, triangles ≤40k total as internal target (not universal limit); monitor real renderer.info, memory.
- Camera and object transforms separate: scroll owns module base position/rotation, pointer influences parent camera/visual group offset, not same property. One frame loop coordinated, no duplicate rAFs and React setState per frame. When not visible or hidden, pause loop. Render on invalidation if at rest. Dispose geometry, materials, textures, renderer and event handlers on unmount, context lost/fallback. Resources sharing reference-count or disposed once.

### 12.2 Normalized narrative progress storyboard

Use normalized stage story progress p ∈ [0,1]. `ScrollTrigger` tied to a naturally scrollable narrative wrapper from H01/H03 introduction to H08 or scoped sticky stage; exact DOM boundaries determined by layout prototype. Avoid pin entire landing from beginning to end. If non-contiguous sections, use one persistent decorative canvas in appropriate scoped story region and rest static poster chapters; no duplicated WebGL renderers. Main visual is consistent even if fallback graphic carries some chapters. Each chapter maps to p ranges and same pose on desktop/mobile; active chapter driven by explicit section intersection or scroll. On reverse scroll, pose is reversible; no random values or accumulating transform. Section jumps resolve correct pose immediately; no "stuck" animation.

| p range | Story phase | Object state | Motion / text relationship |
|---|---|---|---|
| 0.00–0.12 | Invitation | 4 modules separated ~1.6–2.4 world units around center, modest tilt | intro settle; headline independent |
| 0.12–0.28 | Mind Maze | blue module moves into focus and rotates 0→90° locally; other modules lower emphasis without opacity dropping key text | guided rail movement; H03 Maze chapter |
| 0.28–0.44 | Build Lab | terra module slides into near junction orientation; shadow/stack cue | stacked physical metaphor |
| 0.44–0.60 | Brain Blitz | citron module turns to face viewer, two quick controlled orientation changes | rhythm, not flash |
| 0.60–0.76 | Strategy Room | lilac module aligns; previously active modules shift toward common anchor | convergence |
| 0.76–0.94 | Unite | four move into assembled quarter-frame offset; rotations converge; fit negative gap | E5 locally; headline/CTA reveal after but not gated |
| 0.94–1.00 | Completion | assembled mark with modest whole-group orientation settled; no perpetual spin | H08 final CTA and factual info |

**Implementation detail:** store poses as data, each module has position vec3 and quaternion/human-authored rotation for keyframes; interpolate using smoothstep/E5 within range where desired and slerp quaternion, avoid Euler wrap. p=0 and p=1 deterministic. Scroll smoothing lag .50–.8 s max; don't combine GSAP scrub and separate long spring on same pose. Set snapping only on optional explicit button, not page scroll. Scene selection state from tap/focus may preview a module without losing scroll alignment; when exit/next chapter restore progress pose. Provide visible controls if user can select modules (button 4 items with mission names, next/prev optionally). No game mechanics changed.

### 12.3 Mobile same animation intent (not desktop-only)

- Full brand story, hero masked type, mission gestures, scroll-driven assembly, parallax and micro interactions remain on mobile default. **Equivalence criterion:** every chapter has same module focus/assembly outcome and narrative order; no feature inaccessible on touch.
- Use `pointer:coarse` + `hover:none` for touch behavior, not UA device detection. Cursor ring becomes touch active state, hover becomes press/focus, no hover-only info. Scroll is native vertical; avoid pin that fights browser chrome, reserve stage with svh/dvh thoughtfully. Adjust stage framing, distance not storytelling.
- Quality ladder Q2 (desktop/fast): pixelRatio ≤1.75–2, AA if supported, normal geometry; Q1 (mobile/balanced): DPR ≤1.3–1.5, simpler shadow and bevel, same poses, target smooth 60fps where possible; Q0 (low device/slow): DPR ≤1, geometry low, render-on-demand or 2D SVG sequence with same storytelling; reduced-motion final still automatically. Choose levels on capability + measured frame time and optionally quality toggle; don't force low just because viewport mobile. If sustained slow frames (<~30 fps or frame budget repeatedly exceeded), lower quality one step; no visible thrashing/repeated toggling. Pause offscreen, page hidden, route change. No battery abuse. Benchmark real mid-range mobile, not only desktop emulator.
- WebGL unsupported/context lost → fallback 2D still/safe graphic immediately, text/CTA intact. Context recovery optional one controlled reinit, no endless retry. `saveData`/network hints may not exist; feature detect, permit static/low mode. Reduced motion is accessibility preference and takes precedence over quality.

---

## 13. Component library contract

Build semantic components on existing shadcn/Radix or existing accessible primitives; customize skin and motion, not reimplement keyboard/focus behavior. Component registry includes visual variants, role, semantic prop, data loading, and reduced-motion story. Avoid giant single component with many flags; share primitive but separate Campaign/Participant/Ops composition.

| Component | Anatomy / dimensions | Interaction and state | Usage notes |
|---|---|---|---|
| BrandLockup | original mark + wordmark; fixed clear space | home link meaningful label; standalone decorative mark hidden | campaign, shell, pass |
| CampaignButton | 48–56px height, ink on citron or forest/chalk, title-case action + optional arrow | hover M11, focus ring ≥2px, press stable, disabled reason; async busy same width | only one primary at a time, no magnetic on entire hitbox |
| Button / IconButton | primary/secondary/tertiary/destructive; icon 20/24 in 44px target | keyboard enter/space, active, hover, focus, disabled, loading | no unlabeled icon-only |
| CampaignHeader | wordmark, anchors/CTA, stable surface | sticky threshold M01, menu trap if modal, Escape, return focus | no top bar overlay obscuring CTA |
| HeroStage | semantic H1/lead/CTA; graphic sibling; reserved aspect | M02–M04, no-JS poster, viewport fallback | HTML content above canvas |
| UnionScene | Canvas + static poster + controls if meaningful | M09 renderer lifecycle, pause, select, context loss | separate from public SEO content |
| MissionStoryCard | mission motif/heading/image/summary/approved points/duration | M08/12, explicit detail action, no hover-only text | campaign variation |
| MissionCard | small artwork, name/zone, status, official points or explanation | click/tap details, focus visible, M29 on actual update | portal, no digital game |
| MissionIcon | original semantic symbol 20/24 or art large | decorative when label present | no emoji structural icons |
| EventFact | label/value and icon if meaningful | static or deep link; loading/unknown | no fake published facts |
| StatusBadge | textual status + icon + semantic fill; min readable caption | aria-live only targeted state change; no color-only | never decorative status |
| ProgressRail | actual step/mission count and label, connectors | actual stages, current step aria-current; M22/29 | no progress based on scroll for registration |
| DigitalPass | forest header, chalk white QR square, attendee/number, published team, state | M26 decorative rail only; retry/invalid hides QR | auth-scoped, QR no deformation |
| TeamCard / Roster | team mark, name, captain label, members/depts | details link, waiting/published/locked state; M27 once | not user-editable |
| ScheduleList | chronological rows, timezone, active badge/time, mission/zone | explicit deep links; revision info, no stale data claim | mobile single-column; active accessible |
| RankingTable | rank, team, official total, missions scored, status | own team highlight; tie/unranked; safe refresh; M30 controlled | table semantics, no rank fabricated |
| MetricTile | value, denominator/label, optional trend factual | click filter as link if actionable; no fake count | admin only needed KPIs |
| Chart | accessible labels/axes/grid lines; table/data equivalent | no hover-only values; tooltip via keyboard if used | Recharts as PRD; not decorative charts |
| FilterBar | search, status/dept/date selections, reset, active count | URL/query state as appropriate; debounce search 250–350ms; preserve filter/back | no hidden filters or instant data mutation |
| DataTable | semantic thead/tbody, headers, pagination, actions | server sort/filter, stale/error/empty, keyboard scroll region | responsive container, row focus stable |
| DetailDrawer | title, event context, detail groups, action footer | M18, focus trap/restore, Esc, safe dismiss | sticky footer reserves space; destructive confirm |
| FormField | label, field, helper, error; 44px min if interactive | M15, focus ring, loading/disabled, readonly explicitly styled | aria-describedby + invalid, no placeholder label |
| FormStepper | current index / total + named steps if fit | navigation according to verified workflow | actual stage, mobile abbreviated |
| ScoreInput | criterion, max, integer input, current draft, helper | valid/invalid/blank/zero, numeric input keyboard | server math authoritative; zero valid |
| ScannerView | permission call, static camera mask, result region, manual mode | pause on result, confirm explicit, duplicate/invalid/error | no moving scanline/strobe |
| CommandToast | small text + icon, optional meaningful retry/action | only supplementary, aria-live polite or alert as appropriate, dedupe | no persistent result only in toast |
| Skeleton / Empty / Error | matching layout, explanatory title + next action | no loading animation under reduced; Retry target | don't use optimistic fake values |
| AnnouncementList | issued time, heading, audience-permitted data | expand M17 or route, unread only if real tracking | no unwanted notification system |
| AccessibleTabs/Accordion | primitive, selected/expanded metadata | arrow keys and focus per primitive, proper panel association | no tab semantics for unrelated route links |
| SafeDialog | operation summary + reasons, cancel & confirm | M18, alertdialog destructive, escape permitted when safe | no implicit irreversible action |

### 13.1 Semantic state mapping

Status labels must be contextual; preserve underlying contract exactly. These are display text and color categories, not new domain statuses.

| Domain state | Visible Indonesian | Category |
|---|---|---|
| DRAFT | Draf | neutral |
| PENDING | Menunggu review | warning |
| WAITLISTED | Daftar tunggu | warning |
| APPROVED | Disetujui | success |
| REJECTED | Ditolak | danger |
| CANCELLED | Dibatalkan | neutral/danger context |
| ACTIVE | Tiket aktif | success |
| REVOKED | Tiket dicabut | danger |
| PRESENT | Hadir | success |
| VOID | Dikoreksi | review |
| SCHEDULED | Terjadwal | info |
| IN_PROGRESS | Berlangsung | info |
| AWAITING_SCORE | Menunggu nilai | warning |
| COMPLETED | Selesai | success |
| DNS | Tidak mengikuti | neutral/warning |
| DQ | Diskualifikasi | danger |
| FINALIZED | Nilai resmi | success |
| REOPENED | Dibuka ulang | review |
| PROVISIONAL | Sementara | info |
| FINAL | Final | success |
| REVISION_PENDING | Dalam peninjauan | review |

Focus and action state cannot be distinguished by color alone. At least text plus icon/pattern/border. Provide errors alongside controls; if conflict arises, message explains next step without blaming user. Avoid status chip clutter: one main state, secondary details (e.g. assigned time) as text.

### 13.2 Content and microcopy tone

Participant: friendly clear Indonesian "kamu", no slang that excludes older employees; operations neutral direct. Headings describe task, CTA verb + object. Example labels: "Pendaftaranmu diterima untuk ditinjau" (pending not approved), "Tiketmu siap", "Tim belum diumumkan", "Cek waktu sesi", "Menunggu nilai resmi". Admin: "Tinjau pendaftar", "Simpan draf", "Publikasikan tim", "Kunci roster", "Finalisasi nilai", "Tinjau ulang hasil". Explain pending/final/availability; don't say "sukses!" before true. No filler "UNLOCK YOUR POTENTIAL" or excessive English buzzwords. Keep wording accurate: "Daftar UNITERA" not "Beli tiket"; "Tiket QR" not "kode undangan tim"; "Lihat hasil" not "Claim reward". Include only factual help/venue/terms approved. Error examples: "Koneksi terputus. Periksa status terbaru sebelum mengirim ulang."; "Jadwal yang kamu lihat telah diperbarui. Muat versi terbaru."; "Nilai draf tersimpan. Finalisasi belum dilakukan."

---

## 14. Accessibility, responsive parity & performance gates

### 14.1 WCAG 2.2 target

Target **WCAG 2.2 AA** for core website; use enhanced internal 44×44 CSS px touch target rather than relying on minimum 24×24 criterion exceptions; endeavor to honor reduced motion even where WCAG criterion for animation from interactions is AAA. No claim compliance until evaluated.

- Keyboard: Tab order matches reading, skip-to-main, visible focus in light/dark, dialogs trap/restore, Esc, no keyboard trap in canvas or carousel. Sticky UI must not obscure focus; use scroll-margin/padding.
- Content: landmarks, true headings, list/table/button/link semantics; alt and accessible names; text max 200% resize, 320 CSS px reflow except legitimately scrollable table. Do not disable zoom. Form labels, error association, error summary, required labels, accessible authentication with paste/password managers; no cognitive puzzle-only.
- Motion: `prefers-reduced-motion: reduce` render immediately final readable content; no parallax, pin, custom cursor, scrub, looping, or decorative 3D. Static Union poster and same CTA. Optional "Kurangi animasi" control on promo if feasible, user preference independent of OS; settings changes without reload, cleanup. Pause/stop moving content where relevant; no autoplay audio, flashing/strobe, fast scale around focus, disorienting scroll-jack.
- Mobile: no hover-only info; press/focus equivalents; drag alternative buttons/select target; safe area, orientation, zoom, in-page keyboard. Body 16px min, control label ≥15–16px, 44px hit area.
- Appearance: every text contrast pair, focus indicator and meaningful boundary 3:1 target, text contrast 4.5:1; contrast on photos via opaque backing or verified scrim. Color not only for missions, statuses, chart. Use real text instead of text embedded in artwork.
- Live updates: polite single announcement of status when relevant, avoid repeated announcements for timer, poll e.g. official standings only as PRD allows; don't move focus on incoming update; paused while editing.
- Manual testing: screen reader NVDA/VoiceOver/TalkBack depending devices, keyboard, reduced motion, zoom, contrast and dynamic content; automated axe is supplementary, not sole proof.

### 14.2 Responsive parity test matrix

| Device / viewport | Required visual/behavior |
|---|---|
| 320×568 narrow phone | no page-wide horizontal scroll; heading wraps, CTA reachable, QR fits, two-line long labels |
| 375×667 | all hero hierarchy, native scroll, touch parallax/assembly, bottom safe area |
| 390×844 or 412×915 | full motion default as intended, no fake cursor, camera/manual fallback |
| 768×1024 tablet | 8-col layouts, hero art proper, nav adapts, tables contained |
| 1024×768 / landscape phone | no clipped dialog, QR/camera valid, scroll not trapped, keyboard |
| 1440×900 desktop | 12-col editorial quality, full hero & mission choreography, keyboard and fine-pointer cursor |
| 1920×1080 large | max-width with fullbleed art, no oversized unbounded text/table |
| 200% text zoom / 400% reflow equivalent | critical text/actions remain accessible, no forced overlap |
| Reduced motion / no WebGL | same content, route, CTA, poster/story and task outcomes |
| Slow net / low GPU | prompt text+CTA, static fallback, reduced quality with same story, no fake errors |

Do screenshots at key section entry, mid-progress, settle, and all route states, not only hero. Compare desktop/mobile story chapters and text wrapping. Test touch pointer even on tablets, and keyboard on desktop/mobile external keyboard. Use emulation for breadth + real mid-range Android/iOS for GPU/scroll/camera usability. Don't call 60fps achievement unless measured.

### 14.3 Performance budgets (release targets, not claims)

Web Vitals “good” target p75 field, when enough data exists: LCP ≤2.5s, INP ≤200ms, CLS ≤0.1. Lab profile with controlled mobile throttling and actual device, report lab metrics separately from field; don't claim field results from Lighthouse. Additional design budgets (initial guardrails, adjust after measurement with owner):

| Metric | Target / check |
|---|---|
| Hero LCP | text/static poster SSR immediate, independent of WebGL readiness; no splash |
| Initial public route JS | aim ≤200–250 KB compressed application JS before optional WebGL; measure build actual |
| Deferred 3D bundle | loaded separately after core/within viewport/idle as appropriate; aim ≤350 KB compressed unless measured justification |
| Hero poster | ≤250 KB desktop, ≤150 KB mobile ideal WebP/AVIF; responsive sizes |
| Mission images | ≤160 KB each large, ≤90 KB mobile ideally; only first needed eager, dimensions fixed |
| Initial downloaded font | ≤120 KB combined critical subsets; variable faces, preload essential only |
| 3D geometry | ≤40k triangles, ≤20 draw calls starting guardrail, DPR caps |
| Frame | toward 60fps ~16.7ms/frame on supported devices; sustained under ~30fps degrade quality; test real device |
| CLS | reserve media aspect, skeleton actual shape, stable font fallback, no layout shifts on canvas load or update |
| Events/listeners | one scoped scroll timeline per section group, one renderer, no unbounded loop; cleanup after navigation/resize |
| Admin/task routes | no Three.js dependency import, no global GSAP promo bundle; input/scan response priority |

Use native scroll, IntersectionObserver for visibility, GSAP ScrollTrigger for scroll progress, composited transforms/opacity. Profile paint/clip, avoid animating width/height/top/left/margin/padding except small discrete disclosure with height naturally managed and no continuous scroll. Avoid forcing `will-change` everywhere; use temporarily only on intended layer, clear. Cache bounds when needed, separate reads/writes, avoid layout thrash. Dynamic import nonessential scene in client leaf; SSRed poster visible. Lazy load below fold images; do not lazy load main LCP hero if needed. Pause in hidden tab/offscreen. Cancel timers/animation/rAF/observer/listener on route unmount; catch WebGL init failure; dispose resources once. Ensure no scroll-related React setState per frame (only on chapter state change). No canvas interactions intercept scroll, keyboard or link actions. Track bundle per route and WebGL renderer.info; record memory behavior after 10 route transitions.

---

## 15. Engineering implementation architecture

### 15.1 Relationship to existing repo

Before work Codex should inspect `AGENTS.md`, package.json/lockfile, Next and Tailwind major versions, existing shadcn components, routes, auth wrappers, Supabase schema/permissions, tests, current phase, open changes. Keep repo layout existing if sane; below conceptual proposal, no forced move. Preserve business contract. Use package manager existing, no install version by guess. Validate official docs for installed APIs and license. GSAP is correct spelling (not GASP); Three.js as requested.

```text
src/
  app/
    (public)/ ...              # server content/metadata; client motion islands
    (auth)/ ...                # verified forms, small motion
    (participant)/ ...
    (operations)/ admin, staff, judge
  components/
    brand/ BrandLockup, UnionMark, MissionSymbol, PosterArtwork
    campaign/ Header, Hero, Manifesto, MissionStory, ConnectionRail, Finale
    participant/ DigitalPass, TeamCard, MissionCard, ScheduleList, RankTable
    ops/ OpsShell, FilterBar, DataTable, DetailDrawer, Scanner, ScoreInput
    ui/                        # existing primitives, semantic token skin
  design/
    tokens.css or theme.css
    motion-tokens.ts
    mission-identity.ts
  motion/
    gsap-client.ts             # register plugins/eases in client
    use-scoped-motion.ts
    use-motion-preference.ts
    reveal.ts, parallax.ts, pointer.ts, flip.ts
  experience/
    union-stage-client.tsx     # dynamic import, poster fallback
    union-scene.ts             # imperative scene lifecycle
    union-poses.ts             # authored normalized keyframes
    union-quality.ts           # adaptation/fallback policy
  lib/ ...                     # existing PRD domain/Auth/NEXT/Supabase
  tests/ ...
public/
  brand, photos, posters, fonts, optional models
```

Route groups conceptual, don't rename public URLs or break links. Keep Server Components by default; `"use client"` only interactivity/GSAP/canvas leaf. Server content passes safe serializable DTOs; no sensitive fields into public scene or analytics. Use `next/dynamic({ssr:false})` only in client component when renderer needs browser. Ensure static poster loaded with content before mount. Keep auth/status/server cache rules as PRD. Use one animation ownership per element/property: CSS for basic controls, GSAP for complex transforms, Three.js for meshes. If shadcn has existing built-in animations, avoid double tween; standardize tokens. Use no unnecessary animation libs.

### 15.2 GSAP foundation example (illustrative TypeScript, adapt to installed versions)

This is implementation pattern, not compiled project code. Centralize registration, tokens and cleanup; do not paste this into server route. Confirm plugin imports and exact APIs on installed GSAP. CustomEase numeric string verified in official docs (R12/R14).

```ts
// motion/gsap-client.ts
"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, CustomEase, useGSAP);
const curves = {
  engage: ".18,.72,.30,1",
  standard: ".22,.70,.25,1",
  reveal: ".16,1,.30,1",
  exit: ".45,0,.80,.30",
  travel: ".65,0,.35,1",
  settle: ".20,.80,.26,1.08",
  precise: ".33,0,.20,1",
  calm: ".25,.10,.25,1",
} as const;
for (const [name, curve] of Object.entries(curves)) {
  CustomEase.create(`unitera.${name}`, curve);
}
export { gsap, ScrollTrigger, useGSAP };
```

```tsx
// Campaign motion island (conceptual)
"use client";
import { useRef } from "react";
import { gsap, useGSAP } from "@/motion/gsap-client";

export function HeadlineMotion({ children }: { children: React.ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Only visual duplicates carry data-visual-line and aria-hidden.
      // The real heading and CTA remain in DOM and readable.
      gsap.fromTo("[data-visual-line]",
        { yPercent: 105 },
        { yPercent: 0, duration: 0.60, stagger: 0.08,
          ease: "unitera.reveal", overwrite: "auto" });
    });
    return () => mm.revert();
  }, { scope });
  return <div ref={scope}>{children}</div>;
}
```

For actual heading split, use CSS semantic heading with visual line wrappers generated by layout, or GSAP SplitText with accessibility and reflow support appropriate to installed version; avoid duplicate heading text exposed to screen readers. Revert split on unmount/resize when needed. Don't apply opacity:0 to essential content until JS — render default final HTML and use scoped enhancement. Font readiness/resize affect line wrapping; recompute only when necessary and refresh ScrollTrigger after layout stable. If animation split alters focusable inline links, use accessible alternative or no split.

```ts
// scoped parallax example
const mm = gsap.matchMedia();
mm.add({
  desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
  mobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
}, ctx => {
  const amount = ctx.conditions?.desktop ? 6 : 4;
  gsap.fromTo(artLayer, {yPercent:-amount}, {
    yPercent: amount, ease: "none",
    scrollTrigger:{trigger: section,start:"top bottom",end:"bottom top",scrub:.5}
  });
});
return () => mm.revert();
```

**Lifecycle:** useGSAP scoped context with dependency revert where appropriate; `contextSafe` for handlers registered after context creation; listener teardown; no global killAll (may kill unrelated timelines). Register plugin once at module scope client. Use stable refs. Respect reduced motion dynamically; user toggles trigger cleanup and final states. Handle rapid route changes, remount, SSR/hydration, back/forward and scroll restoration. Avoid simultaneous ScrollTrigger and custom smooth scroll; native scroll default. If proposing smooth scroll library, prove necessity and accessibility first; no new dependency merely for effect.

### 15.3 Scene runtime (pseudocode / architecture contract)

```ts
// Illustrative algorithm; use correct types/imports and own tested lifecycle.
// server: show poster + content, client: dynamic render if capable
const state = { progress: 0, visible: true, dirty: true, quality: 1 };
const pose = createAuthoredPoseTable(); // same semantic poses across tiers
const renderer = initRendererWithFallback({
  pixelRatio: min(devicePixelRatio, qualityDprCap),
  alpha: true, antialias: qualityAllowsAA,
});
const scene = createUnionSceneFromOriginalGeometry();
const onProgress = (p: number) => {
  state.progress = clamp(p, 0, 1);
  state.dirty = true;
  requestFrameIfVisible();
};
const renderFrame = () => {
  // interpolate from authored poses; no incremental drift
  applyPose(scene, pose, state.progress);
  applySmallPointerOffsetToParent(scene);
  renderer.render(scene, camera);
  if (moving && visible && !document.hidden) scheduleNextFrame();
};
const teardown = () => {
  stopFrame();
  detachScrollAndPointer();
  resizeObserver.disconnect();
  visibilityObserver.disconnect();
  disposeOwnedGeometryMaterialsTextures();
  renderer.dispose();
};
```

Handle actual WebGL support/context lost and safe fallback; state management must not leak renderers on React Strict Mode double mount. Use ResizeObserver for stage dimension, setSize only when changed, camera matrix updated, safe-fit model. Use visibility observer and document visibilitychange to pause. Use passive pointer/scroll listeners when possible and no preventDefault on main page navigation. Keep event listeners on stage and meaningful controls, not entire protected app. For CSS fallback, use same module-colored SVG positions and transitions or static final image; important story rendered as HTML. All code examples here are conceptual and require lint/typecheck/tests in project.

### 15.4 Metadata, data and privacy

Public title/description reflect one event, correct canonical and locale `id-ID`, approved OG poster and metadata; if internal-only, use owner-approved access/indexing policy (noindex where needed, not security boundary). No confidential company info or employee data in OG/SEO. Auth/participant/admin always protected per PRD and noindex, no private page content in public meta. Favicon/app icon original Union mark, 16/32 and mobile icon variants. No fake Event JSON-LD with missing date/location. If metadata true fields available; never expose private route data for SEO. QR/token/status never in analytics payload, URLs, client logs, screenshot fixtures or third-party scripts. Use authorized image assets, safe data in demo only. Theme/motion preference storage can be local, not identifying.

---

## 16. UI Skills & Codex toolchain

The project owner specifically requests https://www.ui-skills.com/ . This is a skills catalog; don't assume browser plugin installed or use arbitrary packages. Use verified skill names and official install instructions found at R19–R22, then re-check catalog/GitHub contents at actual install time. Installation is an owner-approved repo/workspace action; do not silently install global/unverified skills or overwrite existing AGENTS.md. The document itself includes required rules so Codex can work even absent skill installation.

| Skill | When to use | Expected output / acceptance |
|---|---|---|
| ui-ux-pro-max (existing owner skill) | before each UI phase & design-system/audit | targeted product/style/UX/GSAP/Next/Three guidance; evaluate not blindly accept generated tokens; this spec wins |
| baseline-ui (ibelick) | every component, final design polish | review hierarchy, spacing, use semantic primitives, remove AI-slop; current motion library conflict resolved below |
| fixing-accessibility (ibelick) | auth forms, navigation, dialogs, scanner, table, all controls | report exact violation, impact, targeted fix; color/focus/keyboard/touch/labels |
| fixing-motion-performance (ibelick) | promotional GSAP, three scene, parallax, animated list/route | report layout thrash, paint/GPU loops, cleanup, offscreen, interruptibility; fix within existing GSAP/Three |
| fixing-metadata (ibelick) | public pages and production release | title/description/OG/canonical/index + privacy policy, no duplicates, verify deployed preview |
| Official GSAP docs & installed packages | implementation of chapters | current API, useGSAP/ScrollTrigger/CustomEase/SplitText as appropriate; not a substitute for mandatory tests |
| Official Next.js / Three.js / W3C docs | framework/rendering/a11y | validate actual installed APIs and accessibility targets |

Verified catalog commands (run only in the correct Codex workspace when owner approves; inspect source and dependencies first; CLI behavior/paths may change):

```bash
npx skills add https://github.com/ibelick/skills --skill baseline-ui
npx skills add https://github.com/ibelick/skills --skill fixing-accessibility
npx skills add https://github.com/ibelick/skills --skill fixing-motion-performance
npx skills add https://github.com/ibelick/skills --skill fixing-metadata
```

**Important conflict:** baseline-ui's published instruction prefers Motion/React for JS animation and generally no unrequested animations. Here user explicitly requests substantial GSAP and Three.js, so **do not replace GSAP, add Motion/React unnecessarily, remove required animations, or apply >200ms cap to cinematic narrative**. Apply the cap to immediate UI feedback, not storytelling. Preserve existing Tailwind/shadcn primitives from PRD. Use baseline-ui for deslop/spacing/hierarchy and accessibility improvements, fixing-motion for actual animation audit, not for changing creative direction. Skills are inputs, not authority to modify domain requirements or stack.

Codex invocation guidance: make skills available in correct workspace; call named installed skill(s) with request to audit selected route/components; include findings and changes in phase report. Don't treat `/skill-name` as executable shell command unless actual environment supports it; read skill instructions. If install fails or names differ, report and fall back to document rules rather than forcing download. Keep only necessary skills, not duplicate overlapping UI libraries. Do not send private project data to third-party sites.

---

## 17. Phase planning recommendation (owner approval before execution)

This is a visual implementation breakdown, not replacement of product milestones (M0... previously planned in Codex). Integrate with functional phase dependencies and existing repo. Before coding ask owner to approve revised phase map and define what existing UI is already built. Each step has preview gate; no "complete UI" claim before all route/state and motion tests.

| Proposed design phase | Work / output | Gate |
|---|---|---|
| D0 Audit & reconcile | read PRD, this spec, AGENTS/git status, package/version, routes/data/permissions, existing UI; identify conflicts, missing assets, release status | owner approves scope and route map; no domain changes |
| D1 Visual foundation | create brand vectors and lockup proof, palette/theme/token mapping, typography proof, grid, original module art, asset provenance | explicit visual proof for light/dark, 320/390/1440, brand and typography sign-off |
| D2 Promotional static | SSR H00–H09, public details/missions/schedule/ranking states; CTA lifecycle, real layout/placeholder provenance | complete static website before motion; no AI-slop, no fake data |
| D3 Signature motion | M01–M20, authored GSAP curves, hero, kinetic text, parallax/cursor, Three.js object, mobile same story, fallbacks | motion storyboard review at progress keyframes + real devices; profile performance and a11y |
| D4 Auth & participant | all auth + participant routes, status priority, QR/pass, team/schedule, missions/rank/announcements; M21–M30 | E2E state matrix, pass scanner check, mobile task tests |
| D5 Operations | admin, scanner, judge shell and all screens, tables/forms/permissions, M11/M15/M18/M19/M31–33 | operational scenario tests, correct data authority, no unwanted marketing motion |
| D6 Polish & hardening | run skills audits, accessibility manual/automated, contrast, responsive, CWV, memory, metadata, regression, asset review | evidence for QA checklist; fix all critical/high before release |
| D7 Sign-off | preview, screenshots and video of motion, issue list, release candidate notes, token doc update only approved | owner review; deploy only after product/production gate |

Deliver evidence per phase: route list, change summary, screenshot(s) desktop and mobile, short animation recording/keyframe states when applicable, test commands/results, measured perf, known limitations and next work. Provide real code diff, not only screenshots. Don't install packages/replace architecture without review. Commit in small coherent units and keep rollback path (existing git workflow). Preview build may use seeded fixtures only explicitly marked; no prod data in artifact screenshots.

---

## 18. QA acceptance criteria (traceable, testable)

### 18.1 Design acceptance (visual)

- [ ] V-01: Hero clearly communicates one internal event, headline, primary CTA and role of four missions in visual; not generic SaaS/HR page.
- [ ] V-02: Logo is original vector construction, wordmark kerning verified, dark/light/mono/favicons checked; assets provenance recorded; no copied/trademark-confusing visual assumed approved.
- [ ] V-03: Brand language remains recognizable across promo, participant, pass, admin, staff, judge without same layout.
- [ ] V-04: Paper/Forest palettes and mission colors follow tokens, semantic status separate, no unmeasured foreground combinations, visible focus.
- [ ] V-05: Bricolage/Source Sans proofs at 320, 390, 768, 1440, 200% zoom; long Indonesian labels/no clipping/orphan accidental.
- [ ] V-06: Every section has distinct purposeful composition, whitespace and one focal point; no filler badges, repetitive bento, generic icon benefit blocks, neon/glass everywhere, fake statistics.
- [ ] V-07: No AI-generated human photo/video or unlicensed asset presented as real; approved stock labeled appropriately; original procedural/vector modules.
- [ ] V-08: Actual design reviews static screenshots across all routes and meaningful states; fix clipping/overlap/out-of-bounds.

### 18.2 Motion acceptance

- [ ] M-Q1: All M01–M33 implemented where applicable or marked intentional exception with owner approval; exact default curves/timing tokens used, narrative not blocking input.
- [ ] M-Q2: H01 first-view CTA and H1 present before WebGL; no splash/preloader; hero settles ≤~1.45s after enhancement; revisit and reduced motion don't repeat distracting intro.
- [ ] M-Q3: 4 mission card animation gestures individually distinct and maintain content order.
- [ ] M-Q4: Union p=0 / .20 / .36 / .52 / .68 / .85 / 1 keyframes visually reviewed; reverse scroll, jumps, resize, route back all deterministic; no fake scene restart/drift.
- [ ] M-Q5: Mobile renders same narrative/kinetic text/assembly and same task outcomes; touch interactions replace fine-pointer details; no hover-only information, no scroll-jack.
- [ ] M-Q6: Reduced motion, no-WebGL, context loss, slow net and quality fallback each retain content/CTA and final poster. Preference change while running reverts cleanly.
- [ ] M-Q7: UI response begins <100ms visually where possible; buttons/dialogs/forms/QR remain usable; no animation on scan code, score entry churn.
- [ ] M-Q8: Pointer effect limited to explicit region, never steals keyboard or native cursor/action; no excessive tilt/parallax; no auto-play audio/flashes.
- [ ] M-Q9: 10 route transitions and resizes do not leave extra listeners, ScrollTriggers or WebGL contexts; no duplicate rAF; offscreen and hidden pause.
- [ ] M-Q10: Motion quality profiled on actual mid-range mobile and desktop; report achieved fps/frame timings and fallback threshold, not claim universal 60fps.

### 18.3 Functional UI traceability (unchanged PRD)

| Test case | Expected evidence | Routes |
|---|---|---|
| registration lifecycle | CTA reflects open/full/waitlist/closed, server revalidates; verified route separates account and form | /, /event, /register |
| invalid/duplicate/rate-limited signup | local and summary errors, no approved ticket, preserve permitted input; real server response | /register, /login |
| PENDING/WAITLISTED/REJECTED | no active QR, truthful state and next action | /participant, registration, ticket |
| APPROVED before team | QR active independently; no team draft visible | participant/ticket, team |
| quota concurrency | confirm server authoritative, one last spot not double allowed; stale message | admin/registrations |
| team generate/review/publish/lock | valid pool, no duplicates, manual accessible move/swap, published roster only | admin/teams, participant/team |
| schedule conflicts/unpublished | no fake sessions, validation and publish separate | admin/schedules, participant/schedule |
| scan eligible/duplicate/revoked/invalid/offline | explicit confirm, original time duplicate, no raw secret/PII leak, manual fallback | staff/check-in, staff/history |
| judge draft/final/zero/blank/Brain Blitz | actual integer/range, count ×5 server, finalize dialog, read-only official, stale handling | judge/scores, admin/scoring |
| scores/results | provisional with official count, final only complete, shared rank and unranked correct, revision pending truthful | public/participant/admin leaderboard |
| reports/announcements/settings/staff/audit | role-scoped, published audience, no draft leak, correct actions/recovery | admin routes |
| authorization/privacy | direct URL and API roles enforced; menu visibility not security | all protected routes |
| no fake data | approved data only; empty/loading/error separate | all screens |

### 18.4 Accessibility and performance tests

- Automate Playwright flows at 320/390/768/1440 and desktop/mobile, test reducedMotion:reduce, keyboard-only, back/forward, long labels, disabled and stale states. Use real viewport and real device for scanning and touch. Build screenshots for approved state per route. Do not include private real tokens in screenshot.
- Run axe or equivalent on representative pages and all interactive states; manually check focus trap/restore, keyboard, error summary, screen reader, targets, text zoom/reflow, color/contrast on art and dark themes. Fix serious/critical violations; track remaining with owner.
- Run lint, typecheck, build, unit and PRD integration/e2e tests. Include dependency and bundle diff. No requirement regressions, no console/hydration errors. Verify static SSR fallback with JS disabled or WebGL unsupported. QA no-3D and slow/error states.
- Performance report: lab metrics, route bundle compressed bytes, image/font sizes, trace screenshot/profiling, frame timings under controlled conditions, 3D draw/triangles, GPU quality transitions. Field CWV only when sample available. Identify device/network/browser conditions.
- Third-party skills run reviews and cite exact file snippet/issue + targeted fix; no generic "looks good" endorsement. Verify public metadata/share OG in actual environment; protected routes not indexed or data leaked.
- Final acceptance requires color/type/brand review, animation prototype review, real device/scanner testing, domain test and owner sign-off. Document issues, not hide failures.

---

## 19. Asset production register & unresolved decisions

### 19.1 Required visual assets (all proposed names; create during D1–D3)

| Asset / path concept | Variant / size | Approval and fallback |
|---|---|---|
| brand/union-mark.svg | primary mono, reverse, color; 16/24/32 proof | review optical spacing/silhouette and likeness; text lockup fallback |
| brand/unitera-lockup.svg | horizontal and stacked | approve kerning/clear space; retain original source files |
| brand/mission-{maze,build,blitz,strategy}.svg | separate motif and icon level | distinguish at 20/24 and large; no external asset copy |
| posters/union-separated.svg | desktop/mobile aspect, authored split arrangement | first SSR poster, exact scene fit |
| posters/union-assembled.svg | desktop/mobile aspect | finale and reduced-motion final |
| posters/mission-*.svg or webp | 4 mission chapter art, 4:3/3:2 | original geometry; if no approved photography, use graphic instead |
| photos/human-team-*.webp | documentary licensed/consented, responsive widths | record provenance and focal point; no AI-generated people |
| fonts/brand-display + body | variable WOFF2 subsets + license | verify glyphs and weights; fallback system |
| optional models/union.glb | procedural export/manually authored only if needed | geometry/texture budget, static SVG fallback |
| favicon.ico / icon.svg | 16/32 and approved app icon | mono clear at tiny sizes |
| og/unitera-event.webp/png | 1200×630 composed with official title and no private data | shipping metadata; use original brand art, not unlicensed reference |
| motion snapshots | p=0, .20, .36, .52, .68, .85, 1 at desktop/mobile | internal review screenshots, not marketing assets |
| demo fixtures | fictitious clearly labeled, no real secrets | isolated from prod; no fake QR used as real |

Maintain source and export paths consistent with repo. Single MD handoff contains specifications/briefs, not the binary asset pack or actual motion video. Asset QA before any real publication: provenance, license/consent, no source confusion, intended use, dimensions, compression, color profile, alt/crop, no fake company logo, no reference plagiarism.

### 19.2 Design decisions made without additional explicit owner selection

The owner approved a total visual reboot and delegated creative identity decisions. This file recommends:
- Kinetic Expedition as internal visual direction, *not* a new event concept; retains original four games.
- Paper/Forest/Citron palette, four mission colors, Bricolage Grotesque + Source Sans 3, original Union Mark seed and Union Assembly as signature.
- Native scroll, one scoped Three.js renderer, plain Three.js rather than automatically adding React Three Fiber, CSS for basic micro-interactions and GSAP for choreography.
- Mobile narrative parity with input/render-budget adaptation; reduced-motion and unsupported-WebGL exceptions.
- Proposed screen sizes/motion timings/easing/performance budgets/phase gates; require actual preview/testing and owner sign-off.

These are design choices and targets, not evidence of actual implementation. They supersede V1–V3 visuals only after approval. Keep changes localized and reviewable.

### 19.3 Open items requiring production inputs, not speculation

- Actual company/organizer name/logo (currently no corporate brand identity supplied), event title details/date/venue/time, published capacity, internal access/indexing policy, and approved contact/terms/privacy.
- Actual original/authorized photographs or permission for licensed stock, real physical game instructions/materials/photography and approved venue logistics. No fabricated event photos or testimonials.
- Final brand vector proof & font license/package review; check name/mark similarity and approval. No claim of legal trademark availability.
- Existing repository state and package versions, routing/role implementation, device coverage, camera support, performance and release environment.
- Confirm exact operational decisions still open in PRD A.16/E.2 with organizer; this design doc does not close them. If event official data is absent, show safe unpublished state or clearly design-preview fixture; don't fill guesses.
- Verify scheduler, scoring and QR implementation against underlying PRD before design sign-off. No instruction in this document changes eligibility, rules or privacy.

### 19.4 Design review rubric (owner can use during phase gates)

Score 1–5 for each (5 passes intent, 3 revise, ≤2 redesign); user approval is still necessary.
1. **Event personality**: would employee recognize a real event, not generic SaaS?
2. **Craft**: type, grid, spacing, art, rhythm, edge crop and scale intentional?
3. **Identity consistency**: Union mark, 4 motifs, light/dark tokens, role variants coherent?
4. **Human authenticity**: verified assets, no AI-looking people, no false proof?
5. **Motion storytelling**: every major animation meaningful, distinct, nonblocking and reversible?
6. **Mobile parity**: same story/interactions adapted without inferior experience?
7. **Clarity & accessibility**: legible, keyboard/touch, reduced motion, status and task clear?
8. **Engineering & reliability**: server truth, perf, lifecycle cleanup, error recovery tested?

Target all ≥4; any domain correctness/accessibility/privacy/operational failure blocks release independent of aesthetics. Aesthetic scoring is review rubric, not objective usability metric.

---

## 20. Ready-to-use kickoff prompt for Codex (copy as starting instruction)

```text
Bertindak sebagai Senior Product Designer, Creative Director, Motion Designer,
Creative Developer, dan Senior Frontend Engineer untuk UNITERA.

Baca SECARA LENGKAP:
1) UNITERA-PRD-COMPLETE.md (source of truth domain/flow/data/roles/security/architecture).
2) UNITERA-MASTER-UI-UX-MOTION-SPEC.md (V4, source of truth brand/UI/UX/motion).
3) AGENTS.md dan kondisi repository saat ini (package.json, lockfile, routes,
   auth/permission, existing UI, git status, tests, phase yang sudah dikerjakan).

Kita mempertahankan konsep dan mekanisme UNITERA lama. Total redesign visual
saja sesuai spesifikasi V4. Jangan redesign fungsi/flow, rename mission,
atau menambah fitur P1. Jangan gunakan desain V1–V3 sebagai visual baseline.

Tujuan: website internal corporate event yang premium, playful, modern,
memiliki identitas event yang khas, bukan template SaaS/HR/AI slop.
Promotional website immersive: GSAP, ScrollTrigger, custom easing, kinetic
typography, parallax, creative cursor, distinct card interactions, dan
Three.js Union Assembly. Mobile harus mengalami cerita dan animasi yang sama
dengan interaksi sentuhan dan render quality yang disesuaikan. Semua core
content, registration CTA dan portal harus tetap berfungsi pada reduced
motion, no-WebGL, slow network, dan keyboard.

Gunakan brand/visual system, tokens, screen inventory, seluruh M01–M33,
performance/accessibility gates, dan acceptance criteria dalam dokumen V4.
Asset asli/berlisensi/berizin saja, jangan copy UI/aset referensi, jangan
menggunakan foto atau video manusia AI-generated. Jangan mengarang data
event atau hasil; gunakan fixtures berlabel di dev saja.

Gunakan ui-ux-pro-max yang tersedia, dan skill dari https://www.ui-skills.com/
sesuai §16: baseline-ui, fixing-accessibility, fixing-motion-performance,
fixing-metadata. Periksa sumber dan minta approval sebelum pemasangan jika
belum tersedia. Jangan migrasi GSAP ke Motion/React karena preferensi skill.
Gunakan Next.js, TypeScript, Tailwind, existing shadcn primitives dan backend
PRD. Jangan sentuh domain behavior hanya untuk efek visual.

TUGAS PERTAMA (JANGAN LANGSUNG CODING):
A. Audit baseline repo dan cocokkan requirement / route / state / asset.
B. Susun draft phase plan untuk total redesign dengan dependencies dan
   acceptance gates; integrasikan dengan fase development yang sudah ada.
C. Identifikasi risiko, keputusan bisnis yang belum selesai, kebutuhan
   asset, package yang perlu ditambah, konflik PRD/design, dan angka target.
D. Berikan daftar task phase pertama, estimasi relatif, file yang disentuh,
   test plan dan bukti preview yang akan diberikan.
E. Tanyakan approval gua atas phase plan sebelum eksekusi.

Setelah gua setujui phase, implementasikan phase itu saja; jalankan test,
tampilkan preview desktop/mobile dan motion keyframes, laporkan hasil nyata
dan kekurangan, stop untuk review. Jangan melakukan deployment atau mengklaim
selesai tanpa acceptance. Pertahankan git diff yang mudah direview.
```

---

## 21. Reference ledger (accessed 23 Dec 2026; direct URLs for Codex)

Reference descriptions are evidence for design exploration, not assets to replicate, actual performance benchmarks or user research. Most URLs describe concepts/case studies; check again if content changes. Technical libraries/version-specific imports must be verified against installed versions.

| ID | Source / scope |
|---|---|
| R0 | Internal input: UNITERA-PRD-COMPLETE.md v2.0 (22 Dec 2026), snapshot, sections 01–04, C checklist and D.6 route/state contract. User-approved functional baseline; visual V1–V3 superseded by V4 upon design approval. |
| R1 | Confidency — [Responsive Event Management Mobile App Landing Page UI UX Design](https://dribbble.com/shots/27409930-Responsive-Event-Management-Mobile-App-Landing-Page-UI-UX-Design). Author description of editorial typography, responsive product presentation and conversion. |
| R2 | Jabel Ahmed — [Vertrio Event Agency Landing Page Animation I Webdesign](https://dribbble.com/shots/27952926-Vertrio-Event-Agency-Landing-Page-Animation-I-Webdesign). Author description inspected in live page; animated preview not fully played. Hero letter, mask/photo, scroll/statement and marquee concepts. |
| R3 | Arif Mahmud — [HEXA Event Landing Page Animated Version](https://dribbble.com/shots/22641975-HEXA-Event-Landing-Page-Animated-Version). Shot description; no exact curve/timing observation. |
| R4 | Lia — [Waypoint Event Agency Landing Page](https://dribbble.com/shots/27848482-Waypoint-Event-Agency-Landing-Page). Live author description includes hero/photo/video, card stacking, cursor and mobile/reduced motion; explicitly discloses AI-generated photo/video. Use principles only, not assets. |
| R5 | vino_costa / Roobinium — [Dark Glow Landing Page for Event Ticketing Platform](https://dribbble.com/shots/26650757-Dark-Glow-Landing-Page-for-Event-Ticketing-Platform). Dark glow concept and contrast; not UI clone. |
| R6 | Ofir Design — [OFFF website design case study](https://www.ofirdesign.com/work/offf). Event identity integrated with content/programming/ticketing. |
| R7 | nk.studio — [Awwwards Conference Amsterdam](https://www.iouv.com/work/awwwards-conf-amsterdam/index.html). Creator case study of interactive WebGL city/story and program navigation. |
| R8 | SHIFTBRAIN — [Awwwards Conference Tokyo 2020](https://shiftbrain.com/work/awwwards_2020/?lang=en). Creator case study of context-specific visual identity and transitions. |
| R9 | Fooz case study via Vendry — [OFF Festival](https://www.vendry.io/case-study/off-festival-award-winning-end-to-end-festival-website-with-future-ready-design-424515). Event data, CMS, countdown/schedule and evolving identity. Secondary case listing; not direct usability proof. |
| R10 | ref.digital — [OFFF Forum](https://ref.digital/work/offf-forum/). Lifecycle and type system as guide. |
| R11 | GSAP official docs — [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/), scoped scroll-linked animation and cleanup. |
| R12 | GSAP official docs — [CustomEase](https://www.gsap.com/docs/v3/Eases/CustomEase/) and [Easing](https://gsap.com/docs/v3/Eases/); custom cubic Bézier data support and visualization. |
| R13 | GSAP official docs — [gsap.matchMedia](https://gsap.com/docs/v3/GSAP/gsap.matchMedia%28%29/). Respond to viewport/reduced motion and revert scoped contexts. |
| R14 | GSAP official docs — [React & GSAP](https://gsap.com/resources/React/) and [SplitText](https://gsap.com/docs/v3/Plugins/SplitText/). Hook/lifecycle and text split guidance. |
| R15 | Three.js official manual — [Cleanup](https://threejs.org/manual/pages/cleanup.html). Dispose GPU resources explicitly. For renderer APIs see installed Three.js version documentation at [threejs.org/docs](https://threejs.org/docs/); initial responsive manual URL inaccessible at research time, so use actual renderer/version docs when coding. |
| R16 | Next.js official docs — [Lazy loading](https://nextjs.org/docs/app/guides/lazy-loading). Client component dynamic imports and SSR restriction. |
| R17 | web.dev — [How Core Web Vitals thresholds were defined](https://web.dev/articles/defining-core-web-vitals-thresholds?hl=en), good p75 LCP, INP, CLS; separate field measurement from lab. |
| R18 | W3C — [WCAG 2.2](https://www.w3.org/TR/WCAG22/), accessibility criteria and project enhanced target. |
| R19 | UI Skills — [baseline-ui](https://www.ui-skills.com/skills/ibelick/baseline-ui). Deslop QA, accessible primitives, spacing/hierarchy. GSAP exception explicit. |
| R20 | UI Skills — [fixing-accessibility](https://www.ui-skills.com/skills/ibelick/fixing-accessibility). Focus, keyboard, naming, contrast, form. |
| R21 | UI Skills — [fixing-motion-performance](https://www.ui-skills.com/skills/ibelick/fixing-motion-performance). Layout/paint/compositor, loop cleanup and audit. |
| R22 | UI Skills — [fixing-metadata](https://www.ui-skills.com/skills/ibelick/fixing-metadata). metadata audit, OG/canonical/privacy. |
| R23 | Fontsource — [Bricolage Grotesque, details and license](https://fontsource.org/fonts/bricolage-grotesque/about). Display identity candidate; verify actual source font license and body font at implementation. |
| R24 | Local UI/UX Pro Max skill (project owner skill, execution environment, research 23 Dec 2026): design-system & GSAP/Next/Three targeted searches; Quick Reference §1–3 and mobile pro rules consulted. Recommendations adapted rather than blindly used. |

**Research limitations:** actual playback timing, screenshots/visual proof of some reference videos were not available in the research environment; live page author text and accessible metadata supplied the evidence. No source used as copied UI or assets. The proposed curves, palettes, render budgets, and page compositions are independently authored design decisions. Static color-pair calculations performed; no running UNITERA implementation, render/video, visual mockup, performance test or full WCAG audit was conducted for this document alone. Codex must create and test the implementation and present visual proof before deployment.

---

**END — UNITERA V4 MASTER UI/UX, BRAND & MOTION DESIGN SPECIFICATION.**
