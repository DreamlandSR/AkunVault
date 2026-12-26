# AkunVault

Galeri akun game untuk dijual. Pembeli melihat akun lalu bertanya lewat WhatsApp; admin mengelola akun dan foto.

## Menjalankan

Butuh Node.js 22.19 atau lebih baru.

```
npm install
npm run dev
```

| Perintah           | Fungsi                                     |
| ------------------ | ------------------------------------------ |
| `npm run dev`      | Server pengembangan                        |
| `npm run lint`     | Format dan aturan kode                     |
| `npm run check`    | Pemeriksaan tipe                           |
| `npm test`         | Test unit                                  |
| `npm run build`    | Build produksi                             |
| `npm run test:e2e` | Uji di browser, memakai hasil build        |
| `npm run preview`  | Menjalankan hasil build di runtime Workers |

Sebelum `npm run test:e2e` yang pertama, pasang browsernya dengan `npx playwright install chromium`.
Uji ini memakai data contoh di folder sementara; data lokal, Neon, dan staging tidak tersentuh.

### Database

Isi `DATABASE_URL` di `.env`, lalu jalankan `npm run db:migrasi`. Perintah ini menerapkan migrasi dan mengisi dua game bawaan; aman dijalankan berulang.
Setelah mengubah `src/lib/server/db/skema.ts`, buat berkas migrasi baru dengan `npm run db:buat`.

### Login admin

1. Isi `RAHASIA_PASSWORD` dan `RAHASIA_IP` di `.env` dengan teks acak minimal 32 karakter.
2. Jalankan `npm run db:migrasi` dan `npm run db:lokal` (tabel pembatas login di simulasi lokal). Data simulasi ada di `~/.local/state/akunvault`; di Windows, jalankan semua perintah dari WSL.
3. Jalankan `npm run admin:buat` untuk membuat admin atau mengganti password.
4. Jalankan `npm run dev`, lalu buka `/admin`.

### Penyimpanan foto

Foto asli disimpan di Neon Object Storage. Di Neon Console, pilih cabang yang sama dengan
`DATABASE_URL`, buat bucket **Private** di halaman **Object storage**, lalu ambil nilainya dari
**Connect > Storage > Parameters only**:

| Neon                    | `.env`                 |
| ----------------------- | ---------------------- |
| `AWS_ENDPOINT_URL_S3`   | `S3_ENDPOINT`          |
| `AWS_REGION`            | `S3_REGION`            |
| nama bucket             | `S3_BUCKET`            |
| `AWS_ACCESS_KEY_ID`     | `S3_ACCESS_KEY_ID`     |
| `AWS_SECRET_ACCESS_KEY` | `S3_SECRET_ACCESS_KEY` |

Kelimanya wajib ada; tanpa itu aplikasi menolak berjalan.

### Staging

`localhost` dan staging memakai cabang Neon yang berbeda: `.env` berisi cabang `lokal`,
`.env.staging` berisi cabang `dev`. Keduanya tidak masuk repo. Cabang `lokal` dibuat dari `dev`,
sehingga berisi salinan data dan fotonya; yang berbeda hanya `DATABASE_URL` dan `S3_ENDPOINT`.
Kelola akun asli hanya lewat admin staging.

Bila ada migrasi baru, jalankan `npm run db:migrasi:staging` sebelum `npm run deploy:staging`.

`npm run deploy:staging` memasang `akunvault-staging` ke Cloudflare (perlu `npx cf auth login`).
Rahasianya tersimpan di Cloudflare; kirim ulang hanya bila berubah, dengan `--secrets-file`.

### Cadangan dan pemulihan

Tambahkan `ALAMAT_SITUS=https://…` (alamat situs staging) ke `.env.staging`, lalu seminggu sekali:

```
npm run cadangan:staging
```

Hasilnya ada di `../AkunVault-cadangan`, atau di `FOLDER_CADANGAN` bila diisi: satu berkas data per
pencadangan, foto asli, dan foto pembeli. Foto yang sudah tersalin dilewati. Foto aslinya belum
ditutup, jadi jangan dibagikan dan jangan ditaruh di folder yang tersinkron ke tempat umum. Admin,
sesi, dan hitungan kunjungan tidak ikut dicadangkan.

Memulihkan ke database baru yang kosong:

1. Buat berkas env untuk tujuannya, berisi semua variabel di `.env.example` dan `KV_NAMESPACE_ID`.
2. `node --env-file=<berkas env> skrip/migrasi.ts`
3. `node --env-file=<berkas env> skrip/pulihkan.ts <folder cadangan>/data/<berkas>.json`
4. `node --env-file=<berkas env> skrip/buat-admin.ts`
5. Pasang aplikasinya, masuk ke admin, lalu tekan **Kirim ulang semua data** di halaman Pantauan.

Skrip menolak database yang sudah berisi akun. Bila terputus, jalankan langkah 3 lagi; yang sudah
terkirim dilewati. KV gratis hanya menerima 1.000 tulis per hari, sekitar 250 foto, jadi toko besar
perlu beberapa hari. Untuk mencoba tanpa menyentuh KV asli, isi `KV_LOKAL` dengan sebuah folder.

## Dokumen

- [PRD](docs/PRD.md), [Arsitektur](docs/ARSITEKTUR.md), [Desain](docs/DESAIN.md), [Tugas](docs/TASKS.md), [Review](docs/REVIEW.md), [Rilis](docs/RILIS.md)
