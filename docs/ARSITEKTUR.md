# Arsitektur: AkunVault
Versi: 1.0 (disetujui 24 Desember 2026) · Tanggal: 24 Desember 2026 · Acuan: `docs/PRD.md` 1.0

## 1. Gagasan utama
Halaman pembeli tidak pernah membaca Neon. Setiap kali admin menyimpan perubahan, server
menulis satu **snapshot** (JSON berisi semua akun terbit dan pengaturan toko) ke Cloudflare KV.
Beranda, katalog, dan detail cukup membaca snapshot itu.

Alasannya:
- Halaman pembeli tetap cepat dan hidup walau Neon tidur atau jatahnya habis.
- Dengan sekitar 100 akun, pencarian dan filter cukup dilakukan di memori.
- Data privat tidak ikut ke snapshot, jadi tidak bisa bocor lewat halaman publik.

```
PEMBELI ──> Worker (SvelteKit) ──> KV: snapshot + foto publik
                   └─────────────> D1: hitungan harian

ADMIN ────> Worker (wajib sesi) ─> Neon Postgres: data utama
  │                ├─────────────> Neon Object Storage: foto asli (privat)
  │                ├─────────────> KV: tulis snapshot + foto publik
  │                └─────────────> D1: pembatas login
  └─ di browser: kecilkan foto, blur, ubah ke WebP
```

## 2. Stack
Versi terbaru di npm per 24 Desember 2026; dikunci lewat lockfile saat T-01.

| Bagian | Pilihan | Alasan |
|---|---|---|
| Framework | SvelteKit 3.7 + Svelte 5.63 | Satu proyek untuk halaman publik dan admin; JavaScript yang dikirim kecil |
| Bahasa | TypeScript 6.0 (strict) | Kesalahan tipe ketahuan sebelum rilis; versi 7 belum didukung `typescript-eslint` |
| Hosting | Cloudflare Workers, adapter 10.1, CLI `cf` 1.4 (`cloudflare.config.ts`) | Gratis, tanpa kartu |
| Database | Neon Postgres (Singapura), driver HTTP `@neondatabase/serverless` | Pilihan pemilik |
| ORM | Drizzle 0.45 | Ringan, migrasi berupa SQL yang bisa dibaca |
| Foto publik dan snapshot | Workers KV | Tanpa biaya trafik unduh |
| Foto asli | Neon Object Storage lewat `aws4fetch` | Privat dan kompatibel S3 |
| Hitungan dan pembatas login | Cloudflare D1 | Tidak membangunkan Neon saat ada klik atau serangan login |
| Validasi | Valibot 1.6 | Kecil; skema dipakai di browser dan server |
| WebP di browser | `@jsquash/webp` | Hasil sama di semua browser, termasuk yang tidak bisa membuat WebP sendiri |
| Galeri | PhotoSwipe 5.4 | Geser, cubit-zoom, dan keyboard |
| Gaya | CSS biasa dengan token dari `docs/DESAIN.md` | Tanpa dependensi tambahan |
| Test | Vitest, PGlite, Playwright, axe | Unit, aturan database pada Postgres lokal, alur utama, aksesibilitas |

Node.js minimal 22.19 (di komputer ini 22.23.5). Pengelola paket: npm.

## 3. Struktur folder
```
src/
  routes/
    (publik)/            beranda, katalog, akun/[slug], cara-beli, privasi
    admin/               login dan semua halaman admin
    foto/[kunci]/        penyaji foto publik dari KV
    api/hitung/          hitungan kunjungan dan klik
  lib/
    server/
      db/                skema Drizzle dan kueri
      auth/              sesi, login, pembatas percobaan
      foto/              pemeriksaan file, KV, foto asli
      snapshot/          penyusun dan pembaca snapshot
    foto/                pengecil, blur, encoder (berjalan di browser)
    komponen/  skema/  util/
  hooks.server.ts        penjaga /admin dan header keamanan
migrasi/neon/  migrasi/d1/
skrip/                   buat-admin, migrasi, cadangan, pulihkan
tests/unit/  tests/e2e/
```
Kode di `lib/server` tidak bisa diimpor ke browser; SvelteKit menggagalkan build bila terjadi.

## 4. Data
### Neon Postgres
| Tabel | Kolom utama |
|---|---|
| `admin` | id, nama_pengguna (unik), hash_password, dibuat_pada |
| `sesi` | hash_token (PK), admin_id → admin, kedaluwarsa_pada |
| `game` | id, nama, slug (unik), awalan_kode (unik), nomor_terakhir, aktif, urutan |
| `game_rank` | id, game_id → game, nama, urutan; unik (game_id, nama) |
| `game_atribut` | id, game_id → game, label, tipe (`teks`/`angka`), urutan |
| `game_jenis_login` | id, game_id → game, nama |
| `akun` | id, kode (unik), slug, game_id, rank_id (opsional), nama, harga, status, terbit, diarsipkan_pada, unggulan, keunggulan (maks. 3), item_langka (daftar), catatan, dibuat_pada, diperbarui_pada |
| `akun_atribut` | akun_id, atribut_id, nilai; PK gabungan |
| `akun_jenis_login` | akun_id, jenis_login_id; PK gabungan |
| `foto` | id, akun_id → akun, kunci_asli, kunci_publik (kosong bila belum diproses), urutan, sampul, area_blur, teks_alt, diperiksa_pada, lebar, tinggi, ukuran_byte |
| `pengaturan` | satu baris: nomor_wa, jam_buka, jam_tutup, cara_langsung, cara_rekber, garansi, privasi, dan versi Inggris keempat teks itu (akhiran `_en`) |
| `versi_data` | satu baris: naik otomatis lewat trigger setiap kali data yang dilihat pembeli berubah |

Aturan:
- `harga` bilangan bulat rupiah, lebih dari 0. `status`: `tersedia`, `dipesan`, `terjual`.
- Kode seperti `ML-0012` dibuat dalam satu transaksi dari `nomor_terakhir`; nomor tidak dipakai ulang.
- Index: `akun (terbit, status)`, `akun (game_id)`, `foto (akun_id, urutan)`; paling banyak satu sampul per akun.
- Hapus akun ikut menghapus atribut, jenis login, dan baris foto. Game yang punya akun tidak bisa dihapus.
- Rank harus milik game yang sama dengan akunnya, dan akun yang diarsipkan tidak bisa berstatus terbit.
- Tidak ada kolom untuk password, email, atau OTP akun game.

### Cloudflare D1
| Tabel | Isi |
|---|---|
| `hitungan_harian` | tanggal, kode_akun, kunjungan, klik_wa; PK (tanggal, kode_akun) |
| `percobaan_login` | pengenal (HMAC alamat IP), jumlah, kedaluwarsa_pada |
| `snapshot_kunci` | kunci KV dan SHA-256 isinya, supaya hanya yang berubah yang ditulis |
| `snapshot_status` | satu baris: versi data terakhir yang sudah sampai ke KV |

### Cloudflare KV
| Kunci | Isi |
|---|---|
| `ringkasan:v1` | Beranda dan katalog: akun terbit dari game aktif yang punya foto diperiksa, beserta daftar gamenya |
| `akun:v1:<KODE>` | Detail satu akun, termasuk atribut gamenya yang belum diisi (nilai `null`) |
| `toko:v1` | Nomor WhatsApp, jam balas, cara beli, garansi, privasi |
| `foto:<kunci_publik>:480`, `:960`, `:1920` | WebP yang sudah diblur |
| `og:<kunci_publik>` | JPEG 1200 × 630 untuk pratinjau tautan; dibuat untuk setiap foto supaya sampul bisa diganti kapan saja |

`kunci_publik` acak 128 bit dan selalu baru setiap kali blur diubah.

## 5. Route
### Publik
| Route | Fungsi |
|---|---|
| `GET /` | Akun unggulan, pencarian, pilihan game |
| `GET /katalog` | Query: `q`, `game`, `min`, `maks`, `rank`, `status`, `urut`, `hal` |
| `GET /akun/[slug]` | Detail. Dicari lewat kode; slug lama dialihkan (307) ke slug terbaru |
| `GET /cara-beli`, `GET /privasi` | Penjelasan tetap ditambah isi dari pengaturan |
| `/en`, `/en/katalog`, dan seterusnya | Halaman pembeli yang sama dalam bahasa Inggris. Parameter `[[bahasa=bahasa]]` (`src/params.ts`); teksnya di `src/lib/bahasa/kamus.ts` |
| `GET /foto/[kunci]/[ukuran]` | Foto publik; ukuran selain daftar resmi ditolak |
| `POST /api/hitung` | `{kode, jenis}`; hanya menambah hitungan; hanya dari situs sendiri dan untuk akun yang terbit; admin yang sedang masuk tidak dihitung |
| `GET /sitemap.xml`, `GET /robots.txt` | `/admin` dan seluruh staging memakai header `noindex`, bukan larangan di `robots.txt` |

### Admin (semua kecuali login wajib sesi)
| Route | Aksi |
|---|---|
| `/admin/login` | masuk |
| `/admin` | daftar akun; ubah status, unggulan, arsip, pulihkan; tombol keluar |
| `/admin/akun/baru`, `/admin/akun/[id]` | simpan, terbitkan, tarik, hapus |
| `/admin/akun/[id]` bagian Foto | unggah, urutkan, pilih sampul, hapus |
| `/admin/akun/[id]/foto/[fotoId]` | tutup area dan tandai sudah diperiksa |
| `PUT /admin/api/akun/[id]/foto/[fotoId]` | terima foto asli ≤ 2 MB, simpan privat |
| `GET /admin/api/akun/[id]/foto/[fotoId]` | tampilkan foto asli hanya untuk admin; sesi diperiksa setiap kali |
| `POST /admin/api/akun/[id]/foto/[fotoId]/publik` | terima versi yang sudah ditutup, hapus versi lama |
| `/admin/game`, `/admin/pengaturan` | kelola game; ubah pengaturan |
| `/admin/pantauan` | kunjungan dan klik 30 hari, pemakaian paket gratis, tombol "Kirim ulang semua data" |

## 6. Alur penting
### Foto
1. Admin memilih foto (≤ 10 MB). Browser membuka, mengecilkan sampai ≤ 2 MB dan sisi terpanjang 2560 piksel, lalu mengubahnya ke WebP di Web Worker. Proses ini juga membuang metadata, termasuk lokasi.
2. Foto asli dikirim ke bucket privat lewat `PUT /admin/api/akun/<id>/foto/<fotoId>`. `fotoId` dibuat browser, jadi unggahan yang diulang tidak menghasilkan foto kembar. Saat ini belum ada versi publik.
3. Admin menandai area. Browser menimpa area itu secara permanen, lalu membuat ukuran 480, 960, dan 1920 piksel di sisi terpanjang (total ≤ 400 KB) dan gambar pratinjau tautan (≤ 100 KB).
4. Setelah admin menekan "Sudah diperiksa", versi publik dikirim dan disimpan di KV. Setiap penyimpanan memakai 4 dari 1.000 tulisan KV per hari.
5. Akun baru bisa terbit bila punya minimal satu foto dan semuanya sudah diperiksa; diperiksa ulang di server.

Server memeriksa tanda awal file, dimensi, dan ukuran, serta menolak WebP yang masih memuat
EXIF/XMP. Server tidak bisa mengetahui apakah ID di dalam gambar sudah tertutup; itu tugas admin.
Penutup bawaan adalah **warna solid**. Mosaik tersedia sebagai pilihan, dengan peringatan,
karena teks pendek seperti ID kadang masih bisa ditebak dari mosaik.

### Terbit dan ubah status
Simpan ke Neon → susun ulang snapshot → tulis ke KV. Penyusunan dijalankan `hooks.server.ts`
setelah setiap permintaan tulis admin, bila `versi_data` di Neon lebih baru dari catatan di D1.
Jika KV gagal, admin melihat peringatan di semua halaman dan tombol "Kirim ulang". KV menyebar ke lokasi lain secara bertahap, biasanya sekitar
satu menit; target PRD "paling lama 1 menit" adalah perkiraan, bukan jaminan.

### WhatsApp
Tautan `https://wa.me/<nomor>?text=<pesan>`. Contoh pesan:
> Halo, saya mau tanya akun ML-0012 (Nama Akun). Cara transaksi: Rekber. https://…/akun/ml-0012-nama-akun

Keterangan jam balas memakai zona Asia/Jakarta, dihitung di browser.

### Foto yang sudah terlanjur dilihat
Mengubah blur atau menghapus akun akan menghapus foto dari KV. Salinan di browser orang yang
sudah membukanya, dan pratinjau yang sudah tersimpan di WhatsApp, tidak bisa ditarik.
Akun yang diarsipkan hilang dari situs, tetapi alamat acak fotonya tetap aktif sampai dihapus.

## 7. Keamanan
- **Password admin:** minimal 12 karakter. Server menghitung HMAC-SHA-256 dengan rahasia, lalu bcrypt dijalankan di Postgres (`pgcrypto`). Batas CPU Workers yang 10 ms tidak cukup aman untuk bcrypt di server.
- **Sesi:** token acak 256 bit; database hanya menyimpan hash-nya. Berlaku 12 jam. Cookie `__Host-`, HttpOnly, Secure, SameSite=Lax.
- **Login:** 5 gagal per IP per 15 menit, ditambah batas total 30 per 15 menit. IP disimpan sebagai HMAC, dan IPv6 dihitung per blok /64. Batas total bisa ikut menahan admin saat ada serangan; sesi yang sudah aktif tidak terpengaruh.
- **Otorisasi:** `hooks.server.ts` menolak `/admin/**` tanpa sesi, dan setiap aksi memeriksa ulang.
- **CSRF:** pemeriksaan asal permintaan bawaan SvelteKit tetap aktif.
- **Header:** CSP, HSTS, `nosniff`, `Referrer-Policy`, dan larangan dibingkai. WASM hanya berjalan di Web Worker, jadi CSP halaman tidak perlu mengizinkannya.
- **XSS:** isi dari admin dirender sebagai teks, tanpa HTML mentah.
- **Isian terlarang:** pola alamat email ditolak di semua kolom teks akun.
- **Lupa password:** jalankan ulang `npm run admin:buat` di komputer pemilik; semua sesi lama ikut berakhir; tidak ada reset lewat web.

## 8. Variabel environment
| Nama | Isi |
|---|---|
| `DATABASE_URL` | Koneksi Neon |
| `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET` | Neon Object Storage |
| `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | Kunci bucket |
| `RAHASIA_PASSWORD` | Kunci HMAC password |
| `RAHASIA_IP` | Kunci HMAC pengenal login |
| `ALAMAT_SITUS`, `FOLDER_CADANGAN` | Hanya untuk `skrip/cadangan.ts` |
| `KV_NAMESPACE_ID`, `KV_LOKAL` | Hanya untuk `skrip/pulihkan.ts` |

Binding Cloudflare: `KV`, `D1`. Nilai lokal di `.env` (tidak masuk Git); produksi disimpan
sebagai secret Worker. Kehilangan `RAHASIA_PASSWORD` berarti password admin harus dibuat ulang.

## 9. Batas paket gratis
| Sumber | Batas | Pemakaian rancangan |
|---|---|---|
| Permintaan Worker | 100.000/hari | Tampilan katalog pertama ± 25 permintaan, jadi ± 4.000 per hari |
| CPU Worker | 10 ms/permintaan | Terlewati saat Worker dingin (16-42 ms), belum pernah ditolak; lihat hasil ukur |
| KV baca | 100.000/hari | Setiap foto dan halaman = 1 baca |
| KV tulis | 1.000/hari | 20 foto = ± 61 tulis, jadi ± 16 akun penuh per hari |
| KV simpan | 1 GB | ± 0,8 GB pada 2.000 foto |
| Neon | 1 GB data, 5 GB foto, 5 GB trafik/bulan, 100 CU-jam/bulan | Hanya dipakai saat admin bekerja |

Halaman Pantauan menghitung foto dari catatan ukuran di Neon dan memperingatkan admin mulai 80%.
Trafik, CU-jam, dan jumlah permintaan hanya bisa dilihat di dasbor Neon dan Cloudflare.

Foto publik disimpan browser selama setahun karena kuncinya selalu baru, sehingga kunjungan
ulang jauh lebih hemat. Batas D1 gratis dicek saat T-01.

### Hasil ukur CPU (T-01, 24 Desember 2026)
Diukur lokal di `workerd` lewat `npm run preview`, Intel i7-1065G7, rata-rata 600 permintaan.
Angka mencakup beban server preview, jadi merupakan batas atas untuk komputer ini.

| Halaman | Ukuran snapshot | CPU per permintaan |
|---|---|---|
| Halaman kosong | - | 4,9 ms |
| Katalog, 100 akun × 20 foto | 302 KB | 8,2 ms |
| Katalog, 100 akun, snapshot ringkas | 72 KB | 7,0 ms |
| Katalog, 200 akun × 20 foto | 606 KB | 8,5 ms |

### Hasil ukur CPU di staging Cloudflare (25 Desember 2026)
Diukur dari `cpuTimeMs` di log Cloudflare, lokasi Singapura, 10 foto per akun.

| Halaman | n | p50 | p95 | Maks | Di atas 10 ms | Ditolak |
|---|---|---|---|---|---|---|
| Halaman login, tanpa snapshot | 25 | 2 ms | 10 ms | 11 ms | 1 | 0 |
| Katalog, 100 akun, berurutan | 40 | 7 ms | 30 ms | 42 ms | 11 | 0 |
| Katalog, 200 akun, berurutan | 10 | 6 ms | 24 ms | 24 ms | 1 | 0 |
| Katalog, 200 akun, 8 bersamaan setelah deploy | 160 | 5 ms | 24 ms | 36 ms | 32 | 0 |

Yang mahal adalah beberapa permintaan pertama setelah Worker dingin; setelah hangat 4-7 ms.
Toko dengan sedikit pengunjung akan sering dingin. Cloudflare belum menolak satu pun, tetapi
kelonggaran itu tidak dijamin.

**Keputusan:** snapshot dipecah sejak T-06 menjadi ringkasan katalog dan detail per akun. Karena
jumlah akun hampir tidak berpengaruh, pemecahan saja mungkin tidak cukup, jadi diukur lagi di T-10.

### Hasil ukur CPU katalog asli di staging (T-10, 26 Desember 2026)
200 akun contoh, tepat setelah deploy: 42 permintaan berurutan, lalu 96 permintaan 8 bersamaan.

| Halaman | n | p50 | p95 | Maks | Di atas 10 ms | Ditolak |
|---|---|---|---|---|---|---|
| Katalog | 125 | 6 ms | 30 ms | 39 ms | 28 | 0 |
| Beranda | 14 | 7 ms | 28 ms | 28 ms | 3 | 0 |

**Keputusan:** HTML siap saji di KV belum dibuat. Cloudflare menoleransi kelebihan yang jarang dan
hanya menghentikan Worker yang terus-menerus melewati batas; sejauh ini tidak ada yang ditolak.
**Pemicu:** bila log menunjukkan `exceededCpu` (pembeli melihat galat 1102), HTML beranda dan
katalog tanpa saringan disimpan di KV.

**Diperiksa di T-13:** log staging 3 hari (24-26 Desember 2026), 757 permintaan: tidak ada
`exceededCpu`, p50 6 ms, p95 25 ms, maks 49 ms. Diperiksa lagi setelah rilis.

## 10. Test, CI, dan lingkungan
- **Unit:** pesan WhatsApp, format nomor, filter, kode akun, pemeriksaan file, isi snapshot.
- **E2E:** cari → detail → WhatsApp; login → unggah → blur → terbit → terjual. Ukuran 360 px dan desktop, ditambah pemeriksaan axe. Server uji memakai hasil build dan KV simulasi sendiri per keadaan toko, tanpa Neon.
- **Keamanan:** setiap route admin diuji tanpa sesi; snapshot diuji tidak memuat kunci foto asli.

| Lingkungan | Worker | Neon | KV dan D1 |
|---|---|---|---|
| Lokal | `npm run dev`, atau `npm run preview` untuk runtime Workers | cabang `lokal`, anak dari `dev` | simulasi lokal |
| Staging | `akunvault-staging` | cabang `dev` | terpisah |
| Produksi | `akunvault` | cabang utama | produksi |

- **CI (GitHub Actions):** lint, type-check, unit, build, dan audit dependensi berjalan paralel; E2E setelah build.
- **Deploy:** staging sementara manual lewat `npm run deploy:staging`, otomatis dari `main` menyusul; produksi manual setelah persetujuan pemilik.
- **Rollback:** kembali ke versi Worker sebelumnya untuk kode; migrasi dibuat agar versi sebelumnya tetap berjalan.
- **Cadangan:** riwayat Neon gratis hanya 6 jam. `skrip/cadangan` mengekspor data dan hanya mengunduh foto asli yang baru, karena trafik 5 GB/bulan. Dijalankan mingguan ke komputer pemilik. Hash password tidak ikut, dan foto publik ikut disalin karena versi blurnya dibuat di browser. Hitungan harian di D1 tidak dicadangkan.

## 11. Yang sengaja tidak dipakai
- **AVIF:** encoder-nya berat di HP; WebP sudah memenuhi PRD (WebP/AVIF).
- **Pengolahan gambar di server:** melewati batas CPU paket gratis.
- **Layanan analitik pihak ketiga:** hitungan harian cukup untuk KPI dan tidak butuh cookie.
