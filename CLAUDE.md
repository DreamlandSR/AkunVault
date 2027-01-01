# Aturan Proyek: AkunVault
Galeri akun game untuk dijual. Pembeli tanpa login; satu admin. UI dan dokumen berbahasa Indonesia.

## Stack
- SvelteKit + Svelte 5 · TypeScript strict · Cloudflare Workers
- Neon Postgres + Drizzle · Workers KV · D1 · Neon Object Storage (foto asli)
- Valibot · CSS biasa dengan token · Vitest, Playwright, axe

## Perintah
- Dev: `npm run dev` · Lint: `npm run lint` · Type-check: `npm run check`
- Test: `npm run test` · E2E: `npm run build` lalu `npm run test:e2e`
- Migrasi: `npm run db:buat` (buat berkas), `npm run db:migrasi` (terapkan ke `DATABASE_URL`), `npm run db:lokal` (D1 lokal) · Admin: `npm run admin:buat` · Build: `npm run build`

## Struktur & konvensi
- Halaman publik hanya membaca snapshot di KV, tidak pernah membaca Neon.
- Snapshot disusun ulang otomatis di `hooks.server.ts` setelah setiap permintaan tulis admin. Tabel baru yang isinya dilihat pembeli wajib diberi trigger `naikkan_versi_data`.
- Kode server di `src/lib/server`. Validasi input dengan Valibot di server.
- Setiap aksi dan endpoint admin memanggil `wajibAdmin(locals)`, selain penjaga di `hooks.server.ts`.
- Beberapa kueri sekaligus: pakai `atomik()`; driver HTTP Neon tidak mendukung `db.transaction`.
- Jangan memakai gaya inline; CSP memblokirnya.
- Nama domain memakai bahasa Indonesia (akun, foto, status), mengikuti ARSITEKTUR.md.
- Teks halaman pembeli ada dalam dua bahasa: tulis di `src/lib/bahasa/kamus.ts` (Indonesia dan Inggris), bukan langsung di komponen. Tautan antarhalaman pembeli memakai `resolve(…, ke)` dari `pakaiBahasa()`. Admin hanya berbahasa Indonesia.
- Mobile-first, rapi mulai 360 px, WCAG 2.2 AA.

## Larangan khusus proyek
- Jangan menyimpan password, email, atau OTP akun game.
- Jangan memasukkan foto asli atau `kunci_asli` ke snapshot, log, atau route publik.
- Jangan memakai layanan yang mewajibkan kartu debit/kredit (termasuk Cloudflare R2).
- Jangan mengarang testimoni, jumlah pembeli, diskon, stok, atau hitung mundur.
- Jangan menaruh rahasia di repo. Jangan deploy produksi tanpa persetujuan eksplisit.

## Dokumen acuan
- docs/PRD.md, docs/ARSITEKTUR.md, docs/DESAIN.md, docs/TASKS.md
- Semua UI mengikuti docs/DESAIN.md; preview acuan di docs/design/preview-v2/.
