# Panduan rilis dan serah terima

Situs: https://akunvault.shop · Dijalankan hanya setelah pemilik menyetujui rilis.

## Rilis pertama

1. **Neon:** pakai cabang utama untuk produksi, dengan bucket privat sendiri.
2. **Cloudflare:** KV dan D1 `akunvault-produksi` sudah dibuat pada 26 Desember 2026, dan migrasi
   D1 sudah diterapkan. ID-nya ada di `cloudflare.config.ts`. Bila ada migrasi D1 baru:
   ```
   npx cf d1 migrations apply 6c508cec-7790-4bc6-a49b-fd3e17104e44 --dir migrasi/d1
   ```
3. **`.env.produksi`:** semua variabel di `.env.example`, ditambah `ALAMAT_SITUS=https://akunvault.shop`
   dan `KV_NAMESPACE_ID` (ID KV di `cloudflare.config.ts`). Buat `RAHASIA_PASSWORD` dan `RAHASIA_IP` baru; jangan memakai nilai staging.
4. **Data:** `npm run db:migrasi:produksi`. Untuk membawa akun dari staging, jalankan
   `npm run cadangan:staging`, lalu pulihkan ke produksi seperti di README.
5. **Admin:** `npm run admin:buat:produksi`.
6. **Pasang:** `npm run deploy:produksi -- --secrets-file <berkas>`. Berkas itu hanya berisi delapan
   variabel di `.env.example`. Domain dan sertifikatnya dibuat otomatis.
7. **Kirim data:** masuk ke `/admin`, buka Pantauan, lalu tekan **Kirim ulang semua data**.

## Pengaturan domain di Cloudflare

- **Security > Security rules > Rate limiting rules:** satu aturan (batas paket gratis) untuk semua
  jalur, 300 permintaan per 10 detik per IP, dengan tindakan Block. Jangan lebih rendah: satu pembeli yang
  membuka semua foto memakai sampai 67 permintaan, dan pengguna data seluler sering berbagi satu IP.
- **Bot Preference Sync:** nonaktif, supaya `robots.txt` tetap dari situs ini.

## Diperiksa setelah rilis

- [x] `https://akunvault.shop` terbuka; `http://` dan `www` berpindah ke sana
- [x] Alamat `workers.dev` produksi tidak bisa dibuka
- [ ] `/admin` meminta login; login dan ubah status berhasil
- [x] Tidak ada `noindex` di halaman pembeli, dan sitemap memakai domain toko
- [ ] Pratinjau tautan akun muncul di WhatsApp
- [x] Tombol tanya membuka nomor yang benar

## Bila ada masalah

- **Kode:** Cloudflare > Workers > `akunvault` > Deployments, lalu kembalikan versi sebelumnya.
- **Data:** riwayat Neon gratis hanya 6 jam. Lebih lama dari itu, pakai cadangan mingguan.
- **Perubahan tidak sampai ke pembeli:** tekan **Kirim ulang** di admin.
- **Lupa password:** `npm run admin:buat:produksi`. Semua sesi lama ikut berakhir.

## Perawatan pemilik

| Kapan | Apa |
|---|---|
| Seminggu sekali | `npm run cadangan:produksi`, lalu lihat halaman Pantauan |
| Sebulan sekali | `npm audit` dan pembaruan paket |
| Sebelum 27 Desember 2027 | Perpanjang domain di Hostinger |
