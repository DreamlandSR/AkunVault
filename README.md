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

## Dokumen

- [PRD](docs/PRD.md), [Arsitektur](docs/ARSITEKTUR.md), [Desain](docs/DESAIN.md), [Tugas](docs/TASKS.md)
