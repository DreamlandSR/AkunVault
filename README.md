# AkunVault

Galeri akun game untuk dijual. Pembeli melihat akun lalu bertanya lewat WhatsApp; admin mengelola akun dan foto.

## Menjalankan

Butuh Node.js 22.19 atau lebih baru.

```
npm install
npm run dev
```

| Perintah          | Fungsi                                     |
| ----------------- | ------------------------------------------ |
| `npm run dev`     | Server pengembangan                        |
| `npm run lint`    | Format dan aturan kode                     |
| `npm run check`   | Pemeriksaan tipe                           |
| `npm test`        | Test unit                                  |
| `npm run build`   | Build produksi                             |
| `npm run preview` | Menjalankan hasil build di runtime Workers |

### Database

Isi `DATABASE_URL` di `.env`, lalu jalankan `npm run db:migrasi`. Perintah ini menerapkan migrasi dan mengisi dua game bawaan; aman dijalankan berulang.
Setelah mengubah `src/lib/server/db/skema.ts`, buat berkas migrasi baru dengan `npm run db:buat`.

### Login admin

1. Isi `RAHASIA_PASSWORD` dan `RAHASIA_IP` di `.env` dengan teks acak minimal 32 karakter.
2. Jalankan `npm run db:migrasi` dan `npm run db:lokal` (tabel pembatas login di simulasi lokal). Data simulasi ada di `~/.local/state/akunvault`; di Windows, jalankan semua perintah dari WSL.
3. Jalankan `npm run admin:buat` untuk membuat admin atau mengganti password.
4. Jalankan `npm run dev`, lalu buka `/admin`.

### Staging

`npm run deploy:staging` memasang `akunvault-staging` ke Cloudflare (perlu `npx cf auth login`).
Rahasianya tersimpan di Cloudflare; kirim ulang hanya bila berubah, dengan `--secrets-file`.

## Dokumen

- [PRD](docs/PRD.md), [Arsitektur](docs/ARSITEKTUR.md), [Desain](docs/DESAIN.md), [Tugas](docs/TASKS.md)
