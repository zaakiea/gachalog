# Alur Pengerjaan Pity Count

Dokumen ini mencatat alur kerja Pity Count: satu halaman Wish History dengan tampilan terinspirasi HoYoLab HSR, tabs banner, recent 5★, dan pull counter dari riwayat lokal.

## Ringkasan

| Item | Keterangan |
|---|---|
| Nama | Pity Count |
| Fokus | Wish History Genshin Impact, tampilan HSR-inspired |
| Halaman | Satu halaman `/` |
| Data | IndexedDB lokal |
| Import | Authkey + manual |
| Status | Selesai; uji import authkey asli menunggu pengguna |
| Versi | 0.3.0 |

## Prinsip

1. Satu halaman, tanpa navigasi berlapis.
2. Data tetap di browser.
3. Authkey hanya di memori selama import.
4. Fitur inti diuji sebelum polish.
5. Pull count dihitung dari riwayat; bukan simulasi pity resmi.
6. Tidak ada commit tanpa permintaan.

## Peta Fase

| Fase | Fokus | Status |
|---|---|---|
| 0 | Inisialisasi proyek | Selesai |
| 1 | Penyederhanaan shell dan halaman tunggal | Selesai |
| 2 | Tipe data, Dexie, dan backup | Selesai |
| 3 | Daftar wish, pencarian, filter, pagination | Selesai |
| 4 | Import authkey, manual, dan menu data | Selesai |
| 5 | QA, responsive, keamanan, dan dokumentasi | Selesai |
| 6 | Helper PowerShell, backup UI, dan ketahanan data | Selesai |
| 7 | Redesign HSR, tabs, recent 5★, dan pull counter | Selesai |
| 8 | Gambar karakter Prydwen dan ikon item/weapon | Selesai |
| 9 | Default 4★/5★ dan diagram pity | Selesai |
| 10 | Indikator warna angka pity | Selesai |
| 11 | Default semua rarity | Selesai |
| 12 | Highlight rarity pada daftar wish | Selesai |

## Fase 0 - Inisialisasi

**Status:** Selesai

- [x] Next.js 16 App Router dan TypeScript strict.
- [x] Tailwind CSS 4 dan satu font UI Manrope; mono hanya untuk blok kode.
- [x] Dexie, Zod, Radix UI, Lucide, clsx, tailwind-merge.
- [x] Vitest, Testing Library, jsdom, fake-indexeddb.
- [x] Script lint, typecheck, test, dan build.

## Fase 1 - Penyederhanaan Shell

**Status:** Selesai

- [x] Hapus halaman Dashboard, Riwayat, Statistik, Import, dan Pengaturan.
- [x] Hapus sidebar dan bottom navigation.
- [x] Header minimal: brand, akun, Import, menu data.
- [x] Satu halaman Wish History.
- [x] Halaman 404 disesuaikan.
- [x] Background, tema, dan footer dipertahankan.

## Fase 2 - Data Layer

**Status:** Selesai

- [x] Tipe `WishRecord`, `Account`, dan `AppSetting`.
- [x] Skema Dexie: `accounts`, `wishes`, `settings`.
- [x] Index UID, waktu, banner, rarity, dan sumber.
- [x] Repository import, manual, backup, restore, dan clear.
- [x] Normalisasi response API dan dedupe.
- [x] Validasi backup dengan Zod.

## Fase 3 - Records UI

**Status:** Selesai

- [x] Ringkasan total, 5★, 4★, dan 3★.
- [x] Pencarian nama item.
- [x] Filter banner dan rarity.
- [x] Sorting terbaru/terlama.
- [x] Pagination 50 per halaman.
- [x] Baris wish dengan warna rarity, tipe, banner, dan waktu.
- [x] Empty state dan state filter kosong.
- [x] Skeleton loading.

## Fase 4 - Import dan Manual

**Status:** Selesai

- [x] Route `POST /api/gacha`.
- [x] Validasi URL, authkey, region, dan host resmi.
- [x] Fetch per halaman dengan jeda dan fallback host.
- [x] Pemetaan error authkey, rate limit, dan jaringan.
- [x] Import incremental ke IndexedDB.
- [x] Dialog import dengan progress dan pembatalan.
- [x] Dialog tambah wish manual.
- [x] Menu export/import backup dan hapus data.
- [x] Multi-UID dan pemilih akun.

## Fase 5 - QA dan Dokumentasi

**Status:** Selesai

- [x] Unit test normalisasi, filter, proxy, backup, dan repository.
- [x] Lint, typecheck, test, dan build produksi.
- [x] Emulasi mobile 375px, tablet 768px, dan desktop 1440px.
- [x] Tidak ada horizontal overflow.
- [x] Uji tambah manual, pencarian, akun, menu, dan dialog import.
- [x] Uji proxy dengan authkey palsu: respons 401 dipetakan ke pesan yang benar.
- [x] Tidak ada error console.
- [x] README dan dokumen alur diperbarui.

## Fase 6 - Helper PowerShell dan Ketahanan Data

**Status:** Selesai

- [x] Script `public/tools/get-wish-url.ps1` untuk Windows.
- [x] Deteksi log global dan CN.
- [x] Pencarian cache `webCaches` dan validasi kandidat URL ke host resmi.
- [x] URL disalin ke clipboard tanpa dicetak atau disimpan.
- [x] Tombol unduh helper dan salin perintah di dialog Import.
- [x] Panduan helper dapat dilipat agar form tetap ringkas di mobile.
- [x] Permintaan persistent storage.
- [x] Pesan ramah untuk storage penuh dan database lokal bermasalah.
- [x] Uji helper pada mesin dengan Genshin terpasang: URL valid ditemukan.
- [x] Uji import backup dua akun, perpindahan akun, export, dan hapus data.

## Fase 7 - Redesign HSR dan Pull Counter

**Status:** Selesai

- [x] Latar kosmik, paper sheet ivory, dan ornamen emas orisinal.
- [x] Header sticky "Wish Records Statistics" dengan avatar akun.
- [x] Panel Recent 5★ horizontal.
- [x] Tabs banner yang dapat di-scroll dan dioperasikan dengan keyboard.
- [x] 5★ acquisition records dengan pull count dan progress bar.
- [x] Ringkasan total, rarity, dan current pity untuk tab aktif.
- [x] Menu akun berisi daftar UID dan aksi data.
- [x] Restyle dialog import, manual, backup, hapus data, dan toast ke tema paper.
- [x] Desktop full-width hingga 1440px.
- [x] Data turunan 5★ + unit test.
- [x] QA visual mobile, tablet, desktop, dan perbaikan overflow.

## Fase 8 - Gambar Karakter dan Ikon Item

**Status:** Selesai

- [x] Mapping 407 item dari Yatta API ke `src/data/item-assets.json`.
- [x] Mapping 131 karakter Prydwen ke `src/data/character-art.json`.
- [x] Kartu portrait dan ikon wajah karakter dari Prydwen.
- [x] Ikon weapon dari Enka Network CDN.
- [x] `ItemIcon` memprioritaskan Prydwen icon untuk karakter.
- [x] `ItemArtwork` memprioritaskan Prydwen card untuk Recent 5★.
- [x] Fallback Prydwen → Enka → placeholder.
- [x] Ikon wajah yang lebih jelas di daftar wish dan 5★ records.
- [x] `next/image` + remotePatterns untuk `enka.network` dan `cdn.prydwen.gg`.
- [x] Script `generate:assets`, `generate:item-assets`, dan `generate:character-art`.
- [x] Unit test lookup karakter Prydwen dan aset item.
- [x] Atribusi dan disclaimer aset.

## Fase 9 - Default 4★/5★ dan Diagram Pity

**Status:** Selesai

- [x] Filter rarity `4-5` untuk menampilkan 4★ dan 5★ sekaligus.
- [x] Daftar wish default menggunakan filter 4★ & 5★.
- [x] Data 3★ tetap disimpan dan dihitung untuk pity.
- [x] Empty state khusus tab yang hanya berisi 3★ dengan tombol **Tampilkan semua rarity**.
- [x] Diagram pity ringkasan: nilai saat ini, sisa pull, marker soft pity, dan hard pity.
- [x] Diagram pity kartu 5★: label pity, sisa pull, soft pity, dan hard pity.
- [x] Komponen `PityScale` agar label soft pity sejajar dengan marker.
- [x] Unit test filter 4★ & 5★.
- [x] QA interaksi filter, empty state, diagram, dan responsive 1440/375px.
- [x] Dokumentasi fitur dan batasan diperbarui.

## Fase 10 - Indikator Warna Angka Pity

**Status:** Selesai

- [x] Hapus label soft/hard, skala 0/soft/hard, dan teks sisa pull.
- [x] Hapus marker soft pity, zona soft pity, dan komponen `PityScale`.
- [x] Progress bar tetap tampil tanpa marker dan tanpa label tambahan.
- [x] Angka current pity dan angka pull 5★ diberi warna hijau/kuning/merah.
- [x] Ambang warna: hijau <50%, kuning 50–79%, merah >=80% dari batas pity banner.
- [x] Angka `/ max` tetap muted agar angka utama lebih menonjol.
- [x] Hapus `SOFT_PITY` dan `softPity` dari data turunan.
- [x] Status warna tetap terbaca screen reader melalui teks tersembunyi.
- [x] Unit test batas warna untuk banner Character, Weapon, dan Beginners.
- [x] QA visual dan responsive 1440/375px.

## Fase 11 - Default Semua Rarity

**Status:** Selesai

- [x] Hapus opsi filter 4★ & 5★ dari toolbar.
- [x] Hapus tipe filter `4-5` dan logika filter gabungan.
- [x] Default filter rarity menjadi **Semua rarity**.
- [x] Hapus badge 4★ & 5★ pada header daftar.
- [x] Hapus empty state khusus dan tombol **Tampilkan semua rarity**.
- [x] Tab yang hanya berisi 3★ langsung menampilkan wish tersebut.
- [x] Hapus unit test filter 4★ & 5★.
- [x] QA default, filter 5★/4★/3★, dan responsive 1440/375px.
- [x] Dokumentasi diperbarui.

## Fase 12 - Highlight Rarity Daftar Wish

**Status:** Selesai

- [x] Aksen garis kiri 2px dengan warna rarity.
- [x] Tint background tipis: biru 3★, ungu 4★, emas 5★.
- [x] Hover memperkuat tint secara halus.
- [x] Atribut `data-rarity` pada setiap baris untuk identifikasi dan QA.
- [x] Badge, ikon, teks, dan layout tidak diubah.
- [x] QA warna, hover, desktop 1440px, dan mobile 375px.
- [x] Dokumentasi diperbarui.

## Hasil Verifikasi

| Pemeriksaan | Hasil |
|---|---|
| `npm run lint` | Lulus |
| `npm run typecheck` | Lulus |
| `npm run test` | 52 test lulus |
| `npm run build` | Lulus |
| Responsive 375/768/1440 | Tanpa overflow dokumen |
| Interaksi tabs, pencarian, filter, pagination | Berfungsi |
| Default semua rarity | 10 baris Character; filter 5★/4★/3★ menghasilkan 2/3/5 baris |
| Opsi 4★ & 5★ | Tidak ada di toolbar maupun badge daftar |
| Tab hanya 3★ | Wish langsung tampil dengan default semua rarity |
| Highlight rarity | Baris 3★/4★/5★ memiliki aksen 2px dan tint berbeda; hover menguat |
| Responsive highlight | Tanpa overflow di 1440px dan 375px |
| Indikator warna pity | Hijau <50%, kuning 50–79%, merah >=80%; progress bar tetap tampil tanpa label soft/hard |
| Recent 5★ dan 5★ records | Tampil dan terfilter per tab |
| Gambar karakter/weapon dari CDN | Termuat, 0 gagal |
| Perpindahan akun | Berfungsi |
| Console error | 0 |
| Proxy authkey tidak valid | 401 dengan pesan sesuai |
| Helper PowerShell | Menemukan URL valid; authkey tidak ditampilkan |
| Backup import dua akun | Berhasil |
| Export backup | JSON tanpa authkey |
| Hapus data | Kembali ke empty state |
| Authkey di IndexedDB | Tidak ditemukan |

## Batasan Versi Ini

- Pull count dihitung dari riwayat yang tersimpan; 5★ pertama bisa tidak akurat.
- Tidak menghitung 50/50, fate point, featured item, atau jadwal banner.
- Tidak ada simulasi probabilitas atau grafik tren statistik lanjutan.
- Backup hanya menggabungkan data, belum replace.
- Helper URL hanya untuk Windows PC.
- Import dengan authkey asli belum diuji penuh oleh pengguna.
- Gambar karakter bergantung pada CDN Prydwen; weapon pada Enka; butuh internet.
- Aset game berhak cipta HoYoverse; proyek hanya menampilkan via CDN.
- Belum ada enkripsi data lokal.

## Risiko

| Risiko | Mitigasi |
|---|---|
| Authkey kedaluwarsa | Pesan jelas dan panduan mengambil URL baru |
| API HoYoverse berubah | Proxy terisolasi di satu route dan diuji dengan fixture |
| Data browser hilang | Backup JSON dan pengingat penggunaan berkala |
| File backup rusak | Validasi Zod dan batas ukuran file 25 MB |
| URL berbahaya | Host tetap, allowlist region, tanpa fetch URL bebas |

## Pengembangan Berikutnya

- Uji import dengan authkey asli pada akun pengguna.
- Uji cross-browser (Edge, Firefox) dan audit keyboard.
- Uji data besar sekitar 20.000 wish.
- Ekspor CSV.
- Opsi replace saat restore backup.
- Enkripsi backup dengan passphrase.
- Pembaruan aset otomatis saat karakter/weapon baru rilis.
- Panduan deploy.

## Log

| Tanggal | Perubahan |
|---|---|
| 2026-12-05 | Inisialisasi proyek dan fondasi UI awal |
| 2026-12-05 | Penyederhanaan menjadi satu halaman Wish History |
| 2026-12-05 | Data layer Dexie, import authkey, manual, backup, dan filter |
| 2026-12-05 | QA responsive, unit test, build, dan dokumentasi |
| 2026-12-05 | Helper PowerShell, persistent storage, pesan error, dan QA backup/multi-akun |
| 2026-12-05 | Redesign HSR-inspired, tabs banner, recent 5★, 5★ records, pull count, dan verifikasi responsive |
| 2026-12-05 | Gambar karakter Prydwen, ikon wajah lebih jelas, ikon weapon Enka, fallback, dan dokumentasi aset |
| 2026-12-05 | Skala tipografi desktop diperbesar (17–18px root), ukuran heading/label/kartu disesuaikan, dan verifikasi 1920/1440/375px |
| 2026-12-05 | Default daftar 4★ & 5★, filter rarity gabungan, empty state 3★, dan diagram pity dengan label soft/hard yang sejajar marker |
| 2026-12-05 | Label soft/hard dan sisa pull dihapus; progress bar tetap; angka pity diberi warna hijau/kuning/merah berdasarkan persentase |
| 2026-12-05 | Opsi 4★ & 5★ dihapus; default daftar menjadi semua rarity; badge dan empty state khusus dihapus |
| 2026-12-05 | Highlight rarity pada daftar wish: aksen kiri dan tint biru/ungu/emas, hover menguat |
| 2026-12-05 | Subtitle dan footnote Riwayat 5★ serta teks disclaimer/atribusi footer dihapus; versi footer dipertahankan |
| 2026-12-05 | Riwayat 5★ dijadikan satu baris dengan badge; label 5★ Acquisition Records dan nama banner pada subjudul daftar dihapus |
