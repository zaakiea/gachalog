# Pity Count

Pencatat dan penampil riwayat wish **Genshin Impact** dengan tampilan terinspirasi **HoYoLab HSR Warp Records**. Satu halaman, tanpa login, dan seluruh data tersimpan lokal di browser.

> Status: v0.3.0. Tampilan HSR-style dengan tabs banner, recent 5★, riwayat 5★, indikator warna angka pity, default semua rarity, ikon/splash Genshin dari CDN, helper import Windows, dan backup lokal.

## Daftar Isi

- [Fitur](#fitur)
- [Di Luar Cakupan](#di-luar-cakupan)
- [Teknologi](#teknologi)
- [Kebutuhan Sistem](#kebutuhan-sistem)
- [Instalasi](#instalasi)
- [Script](#script)
- [Cara Menggunakan](#cara-menggunakan)
- [Data dan Keamanan](#data-dan-keamanan)
- [Struktur Proyek](#struktur-proyek)
- [Testing](#testing)
- [Batasan](#batasan)
- [Roadmap](#roadmap)
- [Disclaimer](#disclaimer)
- [Lisensi](#lisensi)

## Fitur

- **Helper PowerShell bawaan** untuk mengambil URL wish history dari cache game di Windows.
- **Import wish history** melalui URL authkey, diambil per halaman dan digabung otomatis.
- **Import incremental** dengan dedupe berdasarkan ID wish.
- **Tambah wish manual** untuk wish yang tidak bisa diimpor.
- **Multi-UID** melalui menu akun di header.
- **Tampilan HSR-inspired**: latar kosmik, header sticky, tip bar, paper sheet ivory, dan ornamen emas.
- **Tabs banner**: Character (default), Weapon, Standard, Chronicled, dan Beginners.
- **Gambar karakter asli** dari Prydwen: kartu portrait untuk Recent 5★ dan ikon wajah untuk daftar/riwayat.
- **Ikon weapon asli** dari Enka Network CDN.
- **Recent 5★**: maksimal 15 hasil terbaru dalam panel horizontal.
- **Riwayat 5★**: nama, banner, tanggal, jumlah pull, progress bar, dan angka pity berwarna hijau/kuning/merah.
- **Ringkasan** total wish, 5★, 4★, 3★, serta progress current pity dengan indikator warna.
- **Arti warna angka pity**: hijau di bawah 50%, kuning 50–79%, merah 80% ke atas dari batas pity banner.
- **Daftar wish** dengan nama item, rarity, tipe item, banner, dan waktu; default menampilkan semua rarity dengan aksen dan tint warna rarity (biru 3★, ungu 4★, emas 5★).
- **Pencarian** nama item, **filter** rarity (semua, 5★, 4★, 3★), serta urutan terbaru/terlama.
- **Data 3★ tetap tersimpan** dan dihitung untuk pity.
- **Pagination** untuk riwayat besar.
- **Backup JSON** untuk export dan import gabung.
- **Hapus data** dengan dialog konfirmasi.
- **Responsive**: mobile full-width dan desktop menggunakan lebar penuh hingga 1440px.

## Di Luar Cakupan

Versi ini sengaja tidak menghitung:

- Status 50/50, guaranteed, fate point, dan Capturing Radiance.
- Featured item, jadwal banner, statistik per versi game, dan win/lose 50/50.
- Simulasi probabilitas pity atau rate 5★.
- Grafik tren statistik, rata-rata pity, atau analisis lanjutan.
- Login, cloud sync, atau database server.
- Helper untuk Android dan iOS.

Pull count dan progress pity dihitung dari riwayat yang tersimpan, bukan dari data resmi HoYoverse.

## Teknologi

| Kategori | Teknologi |
|---|---|
| Framework | Next.js 16 App Router |
| UI | React 19, Tailwind CSS 4, Radix UI, Lucide |
| Bahasa | TypeScript strict |
| Database lokal | IndexedDB melalui Dexie |
| Validasi | Zod |
| Testing | Vitest, Testing Library, jsdom, fake-indexeddb |
| Linting | ESLint |

## Kebutuhan Sistem

- Node.js 22 atau lebih baru
- npm 10 atau lebih baru
- Browser modern dengan dukungan IndexedDB

Tidak ada environment variable yang dibutuhkan.

## Instalasi

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

Build produksi:

```bash
npm run build
npm run start
```

## Script

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Build produksi |
| `npm run start` | Menjalankan build produksi |
| `npm run lint` | ESLint |
| `npm run typecheck` | Pemeriksaan TypeScript |
| `npm run test` | Menjalankan seluruh test |
| `npm run test:watch` | Test dalam mode watch |
| `npm run generate:assets` | Regenerasi mapping item (Yatta) dan gambar karakter (Prydwen) |
| `npm run generate:character-art` | Regenerasi mapping karakter Prydwen saja |
| `npm run check` | Lint + typecheck + test |

## Cara Menggunakan

1. Buka **Wish History** di Genshin Impact dan tunggu riwayat selesai dimuat.
2. Klik **Import** di header.
3. Jika belum punya URL, buka bagian **Belum punya URL? Cara mendapatkan**.
4. Klik **Unduh helper**, lalu jalankan perintah berikut di PowerShell:
   ```powershell
   powershell -ExecutionPolicy Bypass -File "$HOME/Downloads/get-wish-url.ps1"
   ```
5. Helper akan menyalin URL wish history ke clipboard. Tempel URL tersebut di kolom Import.
6. Tunggu proses import selesai. Jumlah wish baru dan duplikat akan ditampilkan.
7. Gunakan tab banner untuk berpindah antara Character, Weapon, Standard, Chronicled, dan Beginners.
8. Lihat panel **Recent 5★** dan bagian **Riwayat 5★** untuk pull count, progress bar, dan warna angka pity.
9. Daftar wish default menampilkan **semua rarity**. Gunakan filter rarity untuk memilih 5★, 4★, atau 3★.
10. Untuk wish yang tidak terdapat pada riwayat API, buka menu **avatar akun** di kanan atas lalu pilih **Tambah wish manual**.
11. Buat backup melalui menu avatar → **Export backup**.
12. Untuk memulihkan data, gunakan **Import backup** pada menu yang sama. Data akan digabung, bukan diganti.

Jika Windows memblokir script karena diunduh dari internet, jalankan:

```powershell
Unblock-File "$HOME/Downloads/get-wish-url.ps1"
```

Helper hanya tersedia untuk **Windows PC**. Jika browser menyimpan unduhan di folder lain, sesuaikan path pada perintah.

## Data dan Keamanan

- Data wish disimpan di **IndexedDB** pada browser ini. Tidak ada database server.
- **Authkey tidak disimpan.** Authkey hanya berada di memori selama proses import, tidak ditulis ke IndexedDB, backup, atau log.
- **Helper PowerShell** hanya membaca `output_log.txt` dan cache lokal, memvalidasi URL ke server resmi HoYoverse, lalu menyalin URL ke clipboard. Helper tidak mengunggah data ke pihak ketiga.
- Aplikasi meminta **persistent storage** agar data tidak mudah dibersihkan otomatis oleh browser.
- Proxy hanya mengakses host resmi yang sudah ditentukan dan menolak region maupun URL yang tidak dikenal.
- Tidak ada analytics atau tracker.
- File backup berisi UID dan riwayat wish. Perlakukan sebagai data pribadi.
- IndexedDB belum terenkripsi. Gunakan perangkat dan profil browser yang aman.
- Authkey biasanya berlaku sekitar 24 jam dan riwayat wish di game terbatas sekitar 6 bulan. Lakukan import dan backup secara berkala.
- Filter rarity hanya memengaruhi tampilan; import tetap mengambil semua halaman agar pull 3★ tersedia untuk perhitungan pity.

### Sumber Aset

- Nama file ikon dan metadata item diambil dari **Yatta API**.
- Kartu portrait dan ikon wajah karakter diambil dari **Prydwen CDN**.
- Ikon weapon diambil dari **Enka Network CDN**.
- Mapping dibangkitkan ke `src/data/item-assets.json` dan `src/data/character-art.json` dengan:
  ```bash
  npm run generate:assets
  ```
- Gambar dioptimasi melalui `next/image`; `cdn.prydwen.gg` dan `enka.network` ada di `images.remotePatterns`.
- Aset membutuhkan koneksi internet. Jika Prydwen/Enka gagal, aplikasi memakai ikon fallback/placeholder.
- Gambar karakter, ikon, splash, dan nama item tetap milik **HoYoverse**. Proyek ini fan-made dan tidak mengklaim kepemilikan aset.

## Struktur Proyek

```text
.
├─ src/
│  ├─ app/
│  │  ├─ api/gacha/route.ts
│  │  ├─ globals.css
│  │  ├─ layout.tsx
│  │  ├─ not-found.tsx
│  │  └─ page.tsx
│  ├─ components/
│  │  ├─ dialogs/
│  │  ├─ layout/           # wish-header, brand
│  │  ├─ providers/
│  │  ├─ records/          # tabs, item assets, 5★ records, wish list
│  │  ├─ ui/
│  │  └─ providers.tsx
│  ├─ data/
│  │  ├─ item-assets.json      # mapping ikon/weapon
│  │  └─ character-art.json     # mapping karakter Prydwen
│  └─ lib/
│     ├─ gacha/proxy.ts
│     ├─ wish/character-art.ts
│     ├─ wish/item-assets.ts
│     ├─ wish/stats.ts         # pull count dan recent 5★
│     ├─ wish/
│     ├─ db.ts
│     ├─ download.ts
│     ├─ use-is-client.ts
│     └─ utils.ts
├─ public/
│  └─ tools/get-wish-url.ps1
├─ scripts/
│  ├─ generate-item-assets.mjs
│  └─ generate-character-art.mjs
├─ tests/
├─ ALUR-PENGERJAAN.md
├─ vitest.config.mts
├─ vitest.setup.ts
├─ next.config.ts
├─ eslint.config.mjs
└─ package.json
```

## Testing

```bash
npm run check
npm run build
```

Test mencakup:

- Normalisasi response API dan dedupe.
- Filter, pencarian, sorting, pagination, dan ringkasan.
- 5★ pull count, recent 5★, current pity, dan edge case 5★ pertama.
- Lookup aset berdasarkan itemId dan nama, termasuk normalisasi nama manual.
- Mapping karakter Prydwen berdasarkan nama, termasuk Hu Tao dan Kamisato Ayaka.
- Validasi backup JSON.
- Keamanan URL proxy dan pemilihan host.
- Penyimpanan Dexie, import duplikat, manual, backup, restore, dan hapus data.

Total: 52 unit test pada 9 file test.

Verifikasi browser yang sudah dilakukan:

- Helper dapat diunduh dari dialog Import dan file statis merespons HTTP 200.
- Import backup dengan dua akun dan 21 wish berhasil.
- Perpindahan akun menampilkan riwayat yang sesuai.
- Tab Character/Weapon memfilter 5★ records dengan benar.
- Default daftar Character menampilkan semua 10 wish; filter 5★, 4★, dan 3★ menghasilkan 2/3/5 baris.
- Opsi filter 4★ & 5★ tidak lagi tersedia; default filter adalah **Semua rarity**.
- Tab Beginners yang hanya berisi 3★ langsung menampilkan wish tersebut tanpa tombol tambahan.
- Baris 3★/4★/5★ memiliki aksen kiri dan tint background berbeda; hover memperkuat tint tanpa overflow.
- Progress bar pity tetap tampil di ringkasan dan kartu 5★ tanpa label tambahan atau sisa pull.
- Angka pity berwarna hijau di bawah 50%, kuning 50–79%, dan merah 80% ke atas.
- Recent 5★, pull count, progress pity berwarna, dan current pity tampil.
- Dialog import dan menu akun menggunakan tema paper yang konsisten.
- 5 kartu portrait karakter Recent 5★, 2 ikon Riwayat 5★, dan ikon daftar wish termuat dari Prydwen/Enka.
- Tidak ada gambar gagal dimuat dan tidak ada error console.
- Layout mobile 375px, tablet 768px, dan desktop 1440px tidak memiliki overflow dokumen.
- Desktop 1440px menggunakan lebar penuh.
- Tidak ada authkey di IndexedDB.

Jalur import dengan authkey asli tetap disarankan untuk diuji langsung pada akun Anda.

## Batasan

- Pull count dihitung dari riwayat yang tersimpan; 5★ pertama bisa memiliki pity sebenarnya lebih tinggi.
- Tidak ada 50/50, fate point, featured item, atau jadwal banner.
- Backup hanya menggabungkan data; belum ada opsi replace.
- Waktu wish ditampilkan sesuai nilai yang tersimpan dari API (waktu server game).
- Gambar karakter dari Prydwen dan ikon weapon dari Enka membutuhkan internet; jika gagal, tampil placeholder.
- Aset game berhak cipta HoYoverse dan di-hotlink dari CDN komunitas, bukan didistribusikan ulang.
- Helper URL hanya tersedia untuk Windows PC; Android/iOS belum didukung.
- Jalur sukses import dengan authkey asli tetap perlu diuji pada akun pengguna.
- Data hilang jika IndexedDB browser dibersihkan dan tidak ada backup.

## Roadmap

- [x] Scaffold Next.js, TypeScript, dan Tailwind
- [x] Satu halaman Wish History
- [x] Dexie dan penyimpanan lokal
- [x] Import authkey dengan dedupe
- [x] Input wish manual dan multi-UID
- [x] Pencarian, filter, sorting, dan pagination
- [x] Backup JSON dan hapus data
- [x] Helper PowerShell bawaan
- [x] Persistent storage dan pesan error penyimpanan
- [x] Tampilan terinspirasi HSR: kosmik, paper sheet, header, tabs
- [x] Recent 5★, Riwayat 5★, pull count, dan current pity
- [x] Default semua rarity dengan filter 5★, 4★, dan 3★
- [x] Highlight aksen dan tint rarity pada daftar wish
- [x] Indikator warna angka pity pada ringkasan dan riwayat 5★
- [x] Gambar karakter Prydwen dan ikon weapon Enka dari CDN
- [ ] Uji import dengan authkey asli
- [ ] Audit keyboard dan cross-browser
- [ ] Ekspor CSV
- [ ] Opsi backup replace
- [ ] Enkripsi backup dengan passphrase
- [ ] Panduan deploy opsional

## Disclaimer

Proyek ini adalah alat penggemar dan tidak berafiliasi dengan HoYoverse. Genshin Impact, nama karakter, senjata, ikon, splash art, dan aset game adalah milik HoYoverse. Gambar karakter ditampilkan melalui CDN Prydwen, ikon weapon melalui Enka Network, dan tidak diklaim sebagai milik proyek ini.

## Lisensi

Lisensi proyek belum ditentukan. Tetapkan lisensi sebelum distribusi publik.
