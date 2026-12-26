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

## Dokumen

- [PRD](docs/PRD.md), [Arsitektur](docs/ARSITEKTUR.md), [Desain](docs/DESAIN.md), [Tugas](docs/TASKS.md)
