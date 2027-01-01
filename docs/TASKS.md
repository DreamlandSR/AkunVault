# Daftar tugas: AkunVault
Acuan: PRD 1.0, ARSITEKTUR 1.0, DESAIN 1.0. Tugas dikerjakan berurutan, satu per satu.

## T-01: Setup proyek, CI, dan uji batas CPU
- Status: done
- User story: dasar
- Kriteria penerimaan:
  - [x] Lint, type-check, test, dan build berjalan lokal
  - [x] `.env.example`, README, dan pipeline CI (lint, test, build, audit) tersedia
  - [x] Halaman katalog dengan 100 akun contoh diukur; keputusan bentuk snapshot dicatat di ARSITEKTUR.md
- Catatan: Diukur ulang di staging Cloudflare (25 Desember 2026); snapshot diputuskan dipecah. CI pertama di GitHub lolos (24 Desember 2026).

## T-02: Skema database dan migrasi
- Status: done
- User story: US-09, US-13
- Kriteria penerimaan:
  - [x] Semua tabel di ARSITEKTUR bagian 4 dibuat lewat migrasi Neon dan D1
  - [x] Aturan harga, status, kode unik, dan satu sampul dijaga oleh database
  - [x] Data awal dua game bisa dimasukkan ulang tanpa duplikat
- Catatan: Migrasi Neon dan D1 sudah ditulis dan diuji lokal (PGlite dan SQLite), lalu migrasi Neon diterapkan ke database pengembangan (25 Desember 2026). Migrasi D1 diterapkan ke staging (25 Desember 2026). Jenis login Neverness To Everness perlu diisi admin.

## T-03: Login admin
- Status: done
- User story: US-08
- Kriteria penerimaan:
  - [x] Route `/admin` tanpa sesi selalu ditolak, dibuktikan test
  - [x] 5 kali gagal dibatasi 15 menit
  - [x] Keluar menghapus sesi; sesi berakhir setelah 12 jam
- Catatan: Password dibuat pemilik dengan `npm run admin:buat`. Diuji di browser terhadap Neon dan D1 lokal; diuji juga di staging Cloudflare.

## T-04: Kelola game dan pengaturan
- Status: done
- User story: US-13, US-14
- Kriteria penerimaan:
  - [x] Game, rank, atribut, dan jenis login bisa diubah
  - [x] Game yang punya akun tidak bisa dihapus
  - [x] Nomor 08… tersimpan sebagai 628…
- Catatan: Rank, atribut, dan jenis login yang masih dipakai akun tidak bisa dihapus. Awalan kode terkunci setelah kode pertama dibuat.

## T-05: Kelola akun dan status
- Status: done
- User story: US-09, US-10
- Kriteria penerimaan:
  - [x] Tambah, ubah, arsip, pulihkan, hapus dengan konfirmasi
  - [x] Status bisa diubah dari daftar
  - [x] Isian berpola email ditolak
- Catatan: Terbit butuh minimal satu foto dan semuanya sudah diperiksa, jadi tombolnya baru muncul setelah T-07 dan T-08.

## T-06: Snapshot publik
- Status: done
- User story: US-10
- Kriteria penerimaan:
  - [x] Snapshot tersusun ulang setiap ada perubahan
  - [x] Test membuktikan tidak ada draf, arsip, atau kunci foto asli di dalamnya
  - [x] Kegagalan KV terlihat dan bisa dicoba lagi
- Catatan: Dipecah menjadi `ringkasan:v1`, `akun:v1:<KODE>`, dan `toko:v1`. Diuji di KV staging. Akun terbit yang semua fotonya belum diperiksa tidak ikut tampil.

## T-07: Unggah foto
- Status: done
- User story: US-11
- Kriteria penerimaan:
  - [x] 20 foto sekaligus dengan kemajuan dan ulang per foto
  - [x] Jenis, ukuran, dimensi, dan metadata diperiksa di server
  - [x] Foto asli tidak bisa dibuka tanpa sesi
- Catatan: Diuji di staging dengan Neon Object Storage sungguhan (25 Desember 2026). Tersisa: uji di HP oleh pemilik. Menghapus foto atau akun ikut menghapus berkas asli dan versi publiknya.

## T-08: Blur, pemeriksaan, urutan, dan sampul
- Status: done
- User story: US-11, US-12
- Kriteria penerimaan:
  - [x] Beberapa area bisa ditutup dengan sentuhan dan mouse
  - [x] Akun tidak bisa terbit sebelum semua foto diperiksa
  - [x] Mengubah blur menghapus versi publik lama
- Catatan: Diuji di staging, termasuk sentuhan dan piksel hasil terbit. Tersisa: uji di HP oleh pemilik. Route foto publik `/foto/[kunci]/[ukuran]` ikut dibuat di sini.

## T-09: Tampilan dasar dan beranda
- Status: done
- User story: US-01
- Kriteria penerimaan:
  - [x] Token dan komponen sesuai DESAIN.md
  - [x] Beranda sesuai preview, termasuk keadaan tanpa akun unggulan
- Catatan: E2E dan axe dipasang di tugas ini, termasuk ke CI.
- Hasil: beranda diisi sampai 5 akun: unggulan dulu (paling banyak 9), lalu akun terbaru yang tersedia. Akun terjual tidak tampil di beranda.
- Sementara: `/akun/[slug]` dan `/privasi` berisi "sedang disiapkan" sampai T-11 dan T-12.

## T-10: Katalog
- Status: done
- User story: US-02
- Kriteria penerimaan:
  - [x] Semua filter, pencarian, dan urutan tersimpan di URL
  - [x] Tabel banding dan daftar ringkas sesuai preview
  - [x] Hasil kosong menyebut filter aktif
  - [x] Halaman ukur sementara `src/routes/uji-cpu` dihapus
- Hasil: CPU diukur ulang di staging; keputusannya di ARSITEKTUR bagian 9.

## T-11: Detail akun, galeri, dan WhatsApp
- Status: done
- User story: US-03, US-04, US-05
- Kriteria penerimaan:
  - [x] Geser, zoom, dan keyboard berfungsi
  - [x] Pesan WhatsApp memuat kode, nama, cara transaksi, dan tautan
  - [x] Akun Terjual tanpa tombol tanya
- Hasil: snapshot detail kini memuat atribut yang belum diisi. Akun yang terbit sebelum T-11 mendapatnya setelah satu simpan di admin.

## T-12: Pratinjau tautan, Cara beli, privasi, dan sitemap
- Status: done
- User story: US-06, US-07
- Kriteria penerimaan:
  - [x] Pratinjau tautan memakai foto yang sudah diblur
  - [x] Risiko ketentuan game dijelaskan
  - [x] `/admin` tidak diindeks
- Catatan: isi garansi dan rekber menunggu pemilik; halamannya menyebut "belum diisi" sampai ada.

## T-13: Hitungan, kapasitas, dan cadangan
- Status: done
- User story: KPI
- Kriteria penerimaan:
  - [x] Kunjungan dan klik dihitung tanpa data pengunjung
  - [x] Peringatan muncul saat kapasitas 80%
  - [x] Cadangan bisa dipulihkan, dibuktikan sekali
- Bukti pemulihan (26 Desember 2026): cadangan staging (2 akun, 17 foto) dipulihkan ke database kosong
  dan KV simulasi. Sembilan tabel dan 64 berkas foto pembeli sama persis, dan situsnya terbuka dari
  sana. Pengiriman ke KV Cloudflare asli belum dicoba.
- `exceededCpu`: tidak ada; lihat ARSITEKTUR bagian 9.

## T-16: Deskripsi dan jenis login
- Status: done
- User story: US-03
- Asal: masukan pemilik
- Kriteria penerimaan:
  - [x] "Item langka" menjadi "Deskripsi" di halaman akun dan formulir admin
  - [x] Formulir akun menjelaskan bila game belum punya daftar jenis login
  - [x] Koma pada jenis login memisahkannya menjadi beberapa pilihan

## T-15: Desain versi 2
- Status: done
- User story: US-01, US-02, US-03
- Asal: masukan pemilik saat melihat staging; dikerjakan sebelum T-14
- Kriteria penerimaan:
  - [x] Beranda, katalog, dan detail mengikuti `docs/design/preview-v2/`
  - [x] Huruf dan isian di HP lebih kecil, target sentuh tetap memenuhi WCAG 2.2 AA
  - [x] Rincian akun rata kiri

## T-14: Review, staging, dan rilis
- Status: doing
- User story: semua
- Kriteria penerimaan:
  - [x] Skill review-standar-website dijalankan dan temuannya diselesaikan (`docs/REVIEW.md`)
  - [ ] UAT oleh pemilik di HP
  - [x] Deploy produksi hanya setelah persetujuan
- Catatan: Tayang di `akunvault.shop` sejak 26 Desember 2026. Tersisa UAT di HP. Langkah rilis di `docs/RILIS.md`.
- Database `localhost` dan staging sudah dipisah sebelum T-12.
- Staging sudah dicegah masuk mesin pencari sejak T-12.

## T-17: Ganti bahasa
- Status: done
- User story: US-15
- Asal: permintaan pemilik
- Kriteria penerimaan:
  - [x] Semua halaman pembeli tersedia dalam bahasa Inggris di `/en`; alamat lama tetap berbahasa Indonesia
  - [x] Pengalih di kepala halaman membuka halaman yang sama beserta saringannya
  - [x] Harga, tanggal, galeri, pesan WhatsApp, dan pratinjau tautan mengikuti bahasa
  - [x] Mesin pencari diberi tahu pasangan bahasanya lewat `hreflang` dan sitemap
- Catatan: tayang di `akunvault.shop` sejak 1 Januari 2027. Tulisan penjual tidak diterjemahkan.

## T-18: Isian bahasa Inggris di Pengaturan
- Status: review
- User story: US-14, US-15
- Asal: permintaan pemilik
- Kriteria penerimaan:
  - [x] Langkah langsung, langkah rekber, garansi, dan tambahan privasi punya isian Inggris yang boleh kosong
  - [x] Versi Inggris situs memakainya; yang kosong menampilkan teks Indonesia dengan keterangan
- Catatan: butuh migrasi `0005_teks_inggris` sebelum dipasang.
