# Brand Guidelines — M. Kaspul Anwar (`@mkaspulanwar`)

Panduan identitas visual (tipografi dan warna) untuk website personal dan karya digital **M. Kaspul Anwar**.

---

## 1. Karakter Visual

- **Arah desain:** *Scandinavian Minimalist / Modern Product Builder* — jujur, bersih, fokus pada keterbacaan tulisan panjang, dengan karakter modern tech berujung sedikit membulat dan sentuhan manusiawi melalui aksen tulisan tangan.
- **Prinsip utama:** Disiplin menggunakan **1 keluarga variable sans modern (`Google Sans Flex`, `ROND: 60`)** untuk seluruh struktur heading & isi, dipadukan dengan **`Google Sans Code`** (lazy-loaded) untuk kode dan **1 aksen tulisan tangan (`La Belle Aurore`)**—kohesif, presisi, dan bebas klise font generik/template.

---

## 2. Tipografi (Final)

Konfigurasi font **Google Sans Flex** (*variable*, axis `ROND`, `display: 'optional'`), **Google Sans Code** (*variable*, `preload: false`, `display: 'fallback'`), dan **La Belle Aurore** (`preload: false`, `display: 'fallback'`) dimuat melalui `next/font/google` di `src/app/layout.tsx` (otomatis di-subset `latin` dan di-self-host saat build), lalu dipetakan ke CSS token di `src/app/globals.css`.

### Daftar Font Utama

| Peran | Font | Weight & Style | Token CSS / Tailwind | Penggunaan |
| :--- | :--- | :--- | :--- | :--- |
| **Heading** | **Google Sans Flex** *(Variable, `ROND: 60`)* | `580, 620` | `--font-heading` / `font-heading` | Judul hero/halaman (`h1` `620`, `-0.025em`) serta heading section (`.section-heading` & `h2` artikel `580`, `-0.02em`) |
| **Body & UI** | **Google Sans Flex** *(Variable, `ROND: 60`)* | `400, 500, 550` | `--font-body` / `font-body` | Teks paragraf utama (`body` `400`), navigasi/CTA (`500`), sub-heading (`h3`), judul kartu, `strong`, dan `th` tabel (`550`, `-0.015em`) |
| **Code / Mono** | **Google Sans Code** *(Variable, `preload: false`)* | `300–800` (normal & true italic) | `--font-mono` / `font-mono` | Inline `<code>`, blok `<pre>`, dan elemen monospace teknis agar satu DNA geometris dengan teks utama |
| **Accent / Script** | **La Belle Aurore** | `400` (normal) | `--font-script` / `font-script` | Kutipan (`blockquote`), nama di hero, tagline footer, dan highlight personal yang unik |

### Type Scale (Skala Ukuran & Tangga Bobot Variable)

| Elemen | Ukuran | Weight | Line Height / Tracking |
| :--- | :--- | :--- | :--- |
| **Page Heading (`h1`)** | `34px` (mobile) / `38px` (desktop) | `620` | `1.15` / `-0.025em` |
| **Hero / Compact Heading (`h1`)** | `24px`–`28px` | `620` | `1.16`–`1.2` / `-0.025em` |
| **Section Heading (`h2`, `.section-heading`)** | `22px` (`1.375rem`) | `580` | `1.3` / `-0.02em` |
| **Sub-heading (`h3`), Card Title, `strong`, `th`** | `15.5px`–`17px` | `550` | `1.3`–`1.4` / `-0.015em` |
| **Body / Isi Konten** | `15.5px` | `400` | `1.7`–`1.74` |
| **Metadata / Nav** | `12px`–`14.5px` | `400`–`500` | `1.5` |

### Fallback & Code Stack

- **Heading fallback:** `ui-sans-serif, system-ui, sans-serif`
- **Body fallback:** `ui-sans-serif, system-ui, sans-serif`
- **Accent fallback:** `cursive`
- **Code fallback (`<code>` & `<pre>`):** `ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace`

### Aturan Penggunaan Tipografi

1. **Jaga tangga bobot *Balanced Editorial Craft* (`620` → `580` → `550` → `500` → `400`) & axis `ROND` (`--font-rond: 60`):** Manfaatkan sumbu kontinu *variable font* `Google Sans Flex` alih-alih `700` (`font-bold`) agar judul tetap tegas namun halus di Dark Mode, dengan ujung sedikit membulat yang presisi (tanpa axis `slnt` agar ukuran font tetap ramping).
2. **Jangan** memakai `font-script` (La Belle Aurore) pada ukuran kecil (`< 18px`) atau untuk teks navigasi/UI agar keterbacaan tetap terjaga.
3. Gunakan `tabular-nums` pada tahun dan angka di daftar proyek/tulisan atau tabel agar sejajar rapi.

---

## 3. Color Palette — Warm Editorial Monochrome (Final)

Skema warna monokrom hangat yang tajam dan tenang agar teks menjadi fokus utama tanpa gangguan warna lain. Mode terang memadukan latar putih bersih dengan *surface* dan tinta **Warm Stone**, sementara mode gelap menggunakan **Warm Charcoal** (*near-black* hangat) alih-alih `#000000` murni untuk mencegah *halation* saat membaca artikel panjang dan menjaga keselarasan suhu warna antar-tema.

### 5 Warna Inti

| Peran | Light Mode | Dark Mode | Kegunaan |
| :--- | :--- | :--- | :--- |
| **Background** (`--bg`) | `#FFFFFF` | `#121211` | Latar belakang utama halaman |
| **Surface** (`--surface-subtle`) | `#F6F5F2` | `#1B1B19` | Card, kotak kutipan, latar gambar, header tabel, blok kode |
| **Text Utama** (`--text-heading`) | `#171715` | `#F0EFEA` | Judul, teks bold, hover link, dan aksen utama |
| **Text Bacaan** (`--text-copy`) | `#292826` | `#D2D1CC` | Paragraf utama dan isi artikel |
| **Muted & Border** (`--text-nav` / `--line-subtle`) | `#6B6A65` / `#E8E7E2` | `#8E8D87` / `rgba(240,239,234,0.11)` | Navigasi, metadata, tahun, dan garis pemisah halus |

### Arti Istilah Warna

- **Background:** Latar belakang utama seluruh halaman (`#FFFFFF` di Light / `#121211` di Dark).
- **Surface (Permukaan):** Warna latar untuk kotak atau wadah yang duduk di atas Background utama supaya batasnya terasa halus tanpa bayangan tebal. *Contoh:* kotak kutipan, latar blok kode, header tabel, dan bingkai gambar (`#F6F5F2` / `#1B1B19`).
- **Text Utama & Text Bacaan:** Warna teks dengan kontras tinggi untuk judul (`#171715` / `#F0EFEA`) dan sedikit lebih lembut untuk paragraf panjang agar nyaman dibaca (`#292826` / `#D2D1CC`).
- **Muted (Redup / Pelengkap):** Warna abu-abu hangat yang sengaja dibuat lebih lembut untuk informasi sekunder agar tidak berebut perhatian dengan konten utama. *Contoh:* tahun proyek, metadata lokasi/tanggal, panah `↗`, dan link navigasi sebelum di-hover (`#6B6A65` / `#8E8D87`).
- **Accent (Aksen / Penekanan):** Warna sorotan untuk menandai elemen penting atau interaksi (link aktif, hover, status terpilih). Karena brand ini memakai palet monokrom, aksennya tidak menggunakan warna cerah melainkan kontras paling tegas (`#171715` / `#F0EFEA`).

### Aturan Penggunaan Warna

1. **Tanpa warna aksen mencolok di UI:** Interaksi (hover, link aktif, tombol) ditandai dengan perubahan kontras monokrom (dari *Muted* ke *Text Utama*) dan garis bawah tipis (`--line-strong`: `#D1CFC8` di Light / `rgba(240,239,234,0.25)` di Dark).
2. **Media proyek sebagai satu-satunya pusat warna:** Warna penuh hanya hadir pada foto dan tangkapan layar proyek serta syntax highlighting kode di artikel.
3. **Konsistensi Light & Dark Mode:** Selalu gunakan CSS variable (`var(--bg)`, `var(--text-heading)`, dll.) di komponen agar transisi tema tetap otomatis dan konsisten.

---

## 4. Aturan Layout & Elemen yang Dihindari

1. **Dilarang menggunakan line divider:** Jangan pernah menambahkan garis pemisah horizontal (`<hr>`, `border-b`, atau `border-t`) untuk memisahkan header, navigasi, atau antar-section. Pemisahan antar-bagian harus mengandalkan **whitespace (ruang kosong)** dan hierarki tipografi.
2. **Border hanya untuk wadah tertutup:** Garis tipis (`--line-subtle`) hanya boleh dipakai sebagai bingkai wadah tertutup (seperti kartu hero, kotak kutipan, bingkai gambar, tombol pill, tabel, dan blok kode), bukan sebagai garis pemisah bebas.
3. **Hindari karakter pemisah generik (`-`, `—`, `·`):** Kurangi dan hindari penggunaan tanda hubung (`-` atau *em dash* `—`) maupun titik tengah (*middle dot* `·`) sebagai pemisah metadata UI (seperti `Kategori · Tahun`) karena terasa generik ala template AI. Pisahkan metadata menggunakan **ruang kosong (*whitespace*)**, perataan kiri dan kanan (`justify-between`), atau baris terpisah.
4. **Rasio banner proyek `16:9` & kartu tanpa panah dekoratif:** Bingkai banner proyek menggunakan rasio widescreen slide presentasi/PPT `16:9` (`aspect-video`) dengan *nested radius* bersih, tanpa ikon panah dekoratif (`↗`) pada kartu proyek.

---

## 5. Prinsip Rekayasa & Konten (YAGNI)

Website ini dibangun dengan prinsip **YAGNI** (*You Aren't Gonna Need It*) — hanya menambahkan teknologi, fitur, atau abstraksi ketika kebutuhan nyatanya sudah ada.

1. **Kesederhanaan di atas kompleksitas:** Jangan menambahkan CMS eksternal, database, library animasi berat, atau fitur spekulatif (seperti multi-bahasa atau MDX) sebelum benar-benar dibutuhkan. Konten dikelola langsung melalui Markdown (`.md`) dan TypeScript (`.ts`) di VS Code + Git.
2. **Server-first & minim JavaScript:** Pertahankan halaman sebagai Server Component statis (`output: 'export'`). Gunakan `'use client'` hanya pada komponen terkecil yang benar-benar butuh interaksi browser (seperti `ThemeToggle` dan tombol *copy code*).
3. **Hapus kode & data yang tidak dipakai:** Tidak menyimpan *dead code* atau fitur "siapa tahu nanti perlu" di codebase—semua eksperimen lama tetap aman di riwayat Git.
4. **Upgrade hanya saat ada kebutuhan nyata:** Jika suatu saat proyek membutuhkan komponen interaktif di tengah artikel (mis. slider *before/after* hasil model Computer Vision), barulah beralih ke MDX secara terukur tanpa membebani arsitektur hari ini.
