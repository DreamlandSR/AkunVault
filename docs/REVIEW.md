# Laporan Review: AkunVault sebelum rilis pertama

Tanggal: 26 Desember 2026 · Cakupan: audit penuh kode aplikasi, konfigurasi, dan staging

## Keputusan: layak rilis setelah daftar "Menunggu pemilik" selesai

Tidak ada temuan Kritis atau Tinggi. Temuan Sedang sudah diperbaiki di cabang T-14.

## Pemeriksaan otomatis

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Lint, tipe, build | Lolos | |
| Test unit | Lolos | 191 test; coverage tidak diukur |
| Test browser | Lolos | 105 lulus, 3 sengaja dilewati; HP 360 px dan desktop |
| Audit dependensi | Lolos | Produksi: 0 kerentanan. Alat pengembang: 4 tingkat sedang |
| Pindai rahasia | Lolos | Nilai asli di berkas `.env` dan pola kunci umum dicari di seluruh riwayat git. gitleaks tidak dijalankan karena tidak terpasang |
| Lighthouse HP (staging) | Lolos | Performa 98 sampai 100, aksesibilitas 100, praktik terbaik 100. SEO 66 sampai 69 karena staging sengaja `noindex` |

LCP 1,2 sampai 1,5 detik dan CLS 0. Ini hasil simulasi, bukan HP sungguhan.

## Temuan

| # | Tingkat | Kategori | Lokasi | Masalah | Status |
|---|---|---|---|---|---|
| 1 | Sedang | Keamanan | `src/routes/api/hitung/+server.ts` | Kiriman hitungan tidak dibatasi, sehingga satu orang bisa menghabiskan jatah harian D1 yang juga dipakai login admin | Diperbaiki: 60 per menit per alamat IP di tiap lokasi Cloudflare |
| 2 | Sedang | SEO | `src/hooks.server.ts` | `www` dan `http` belum dialihkan ke satu alamat | Diperbaiki |
| 3 | Sedang | Fungsional | `src/lib/assets/favicon.svg` | Ikon tab masih logo Svelte | Diperbaiki |
| 4 | Rendah | Proses | `package.json`, `docs/` | Belum ada perintah produksi, panduan rilis, dan CHANGELOG | Diperbaiki |
| 5 | Rendah | Dependensi | `drizzle-kit` → `esbuild` | Celah server dev esbuild. Hanya ada di alat pembuat migrasi, tidak ikut ke situs | Diterima; ikuti pembaruan drizzle-kit |
| 6 | Rendah | Ketersediaan | Paket gratis Cloudflare | Banjir permintaan bisa menghabiskan jatah 100.000 permintaan per hari | Pasang satu aturan pembatas, lihat `docs/RILIS.md` |

## Yang diperiksa dan sudah baik

- **Akses admin:** diperiksa di `hooks.server.ts` dan lagi di setiap aksi serta endpoint. Foto dicari bersama id akunnya.
- **Login:** bcrypt atas HMAC, 5 percobaan per IP dan 30 total per 15 menit, token sesi disimpan sebagai hash, cookie `__Host-` HttpOnly, Secure, SameSite.
- **Foto asli:** di bucket privat, hanya bisa dibuka admin, dan tidak pernah masuk snapshot.
- **Kiriman dari situs lain** ditolak (403). CSP tidak mengizinkan skrip atau gaya inline tanpa izin.
- **Data pribadi:** pembeli tidak mengisi apa pun dan tidak menerima cookie. Isian admin menolak alamat email.

## Menunggu pemilik

- [x] Langkah transaksi langsung, langkah rekber, dan garansi diisi di Pengaturan
- [x] Semua foto NTE-0002 diperiksa; nickname di 3 foto dibiarkan terlihat atas keputusan pemilik
- [ ] Uji di HP sungguhan, dari beranda sampai WhatsApp
- [x] Persetujuan rilis (26 Desember 2026)

## Tidak dapat diverifikasi di sini

- Tampilan di iPhone, Samsung Internet, dan Firefox. Uji otomatis hanya memakai Chromium.
- Pembaca layar sungguhan.
- Pemulihan cadangan ke KV Cloudflare asli. Pemulihan ke database dan KV lokal sudah dibuktikan.
