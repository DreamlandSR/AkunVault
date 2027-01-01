# PRD: AkunVault
Versi: 1.0 (disetujui 24 Desember 2026) · Tanggal: 24 Desember 2026 · Pemilik: penjual/admin AkunVault

## 1. Latar belakang & tujuan
Penjual membutuhkan satu tempat untuk menyimpan, menata, dan memamerkan foto akun game yang
dijual. Pembeli, yang mayoritas memakai HP, perlu melihat isi akun dengan jelas, merasa yakin,
lalu menghubungi penjual lewat WhatsApp.

Tujuan:
1. Pembeli memahami harga, status, dan keunggulan akun tanpa harus bertanya dulu.
2. Admin bisa menerbitkan akun baru dan mengubah status dengan cepat dari HP atau laptop.
3. Data sensitif akun game tidak pernah bocor lewat foto atau tersimpan di sistem.

## 2. Ukuran keberhasilan (KPI)
Angka target adalah usulan awal, ditinjau setelah ada data satu bulan.

| KPI | Target | Cara ukur |
|---|---|---|
| Klik "Tanya akun ini" per kunjungan halaman detail | ≥ 5% | Hitungan harian per akun, tanpa identitas pengunjung |
| Waktu admin menerbitkan akun dengan 10 foto | ≤ 5 menit | Uji langsung saat UAT |
| Waktu admin mengubah status | ≤ 10 detik dari daftar akun | Uji langsung saat UAT |
| LCP halaman detail di HP | ≤ 2,5 detik | Lighthouse mobile |
| Foto terbit yang memperlihatkan ID/nickname/email | 0 | Pemeriksaan admin sebelum terbit |

## 3. Pengguna & peran
| Peran | Login | Hak akses |
|---|---|---|
| Pembeli | Tidak | Melihat akun yang terbit, mencari, menyaring, membuka WhatsApp |
| Admin (satu orang) | Wajib | Semua fitur pengelolaan akun, foto, game, dan pengaturan |

## 4. Ruang lingkup
### Termasuk (MVP)
- Halaman pembeli: Beranda, Katalog, Detail akun, Cara beli, Kebijakan privasi, 404.
- Halaman admin: Login, Daftar akun, Formulir akun, Pengelola foto dan blur, Game, Pengaturan.
- Game bawaan: Neverness To Everness dan Mobile Legends. Admin bisa menambah game lain sendiri.
- Dua cara transaksi yang dipilih pembeli: langsung atau rekber.

### Tidak termasuk
Pembayaran online, pendaftaran pembeli, multi-penjual, chat di dalam web, testimoni/ulasan,
penyediaan jasa rekber oleh website, dan aplikasi mobile.

### Kapasitas rancangan
- Sekitar 100 akun tersimpan (termasuk yang terjual), maksimal 20 foto per akun.
- Maksimal 2.000 foto. Versi publik ≤ 400 KB per foto (semua ukuran) = ± 0,8 GB.
- Foto asli privat dikecilkan sampai ≤ 2 MB per foto = ± 4 GB.
- Admin melihat sisa kapasitas dan mendapat peringatan saat terpakai 80%.
- Batas foto per akun disimpan sebagai konfigurasi agar bisa dinaikkan.

## 5. User story & kriteria penerimaan

### Pembeli
**US-01: Beranda.** Sebagai pembeli, saya ingin langsung melihat akun unggulan agar cepat menilai isi toko.
- [ ] Akun unggulan yang dipilih admin, pencarian, dan pilihan game terlihat tanpa halaman pembuka.
- [ ] Jika belum ada akun unggulan, tampil akun terbaru yang tersedia.
- [ ] Pilihan game hanya memuat game aktif yang punya akun terbit.

**US-02: Katalog.** Sebagai pembeli, saya ingin menyaring akun agar menemukan yang sesuai anggaran.
- [ ] Filter: game, harga minimum/maksimum, rank, dan status; bisa digabung.
- [ ] Filter rank muncul setelah game dipilih, dan hanya untuk game yang punya rank.
- [ ] Urutan: terbaru, harga terendah, harga tertinggi.
- [ ] Bawaan: menampilkan Tersedia dan Dipesan; Terjual muncul lewat filter status.
- [ ] Pencarian mencakup kode, nama akun, game, dan deskripsi.
- [ ] Filter tersimpan di URL sehingga bisa dibagikan dan tombol kembali berfungsi.
- [ ] Hasil kosong menyebut filter aktif dan menyediakan tombol untuk menghapusnya.

**US-03: Detail akun.** Sebagai pembeli, saya ingin melihat isi akun dengan jelas agar yakin sebelum bertanya.
- [ ] Harga, status, dan maksimal 3 keunggulan utama terlihat di layar pertama pada 360 × 640.
- [ ] Galeri bisa digeser, di-zoom (cubit di HP, klik/tombol di desktop), dan dipakai dengan keyboard.
- [ ] Foto tampil utuh; tidak ada bagian yang terpotong pada tampilan galeri.
- [ ] Tampil: kode akun, rank, atribut sesuai game (mis. jumlah skin/hero), deskripsi, jenis login, tanggal pembaruan.
- [ ] Informasi yang belum diisi ditulis "Belum dicantumkan", tidak disembunyikan.

**US-04: Tanya lewat WhatsApp.** Sebagai pembeli, saya ingin bertanya tanpa mengetik ulang detail akun.
- [ ] Pembeli memilih "Langsung" atau "Rekber"; pilihan ikut masuk ke pesan.
- [ ] Tombol membuka WhatsApp dengan pesan berisi kode, nama akun, cara transaksi, dan tautan akun.
- [ ] Di HP, harga dan tombol selalu terlihat di bawah layar dan tidak menutupi isi halaman.
- [ ] Jam balas "07.00–22.00 WIB" tampil di dekat tombol. Di luar jam itu ada keterangan bahwa balasan menyusul; tombol tetap aktif.
- [ ] Status Dipesan: tombol berubah menjadi "Tanya ketersediaan".

**US-05: Akun terjual.** Sebagai pembeli, saya ingin tahu akun sudah terjual agar tidak salah berharap.
- [ ] Halaman tetap bisa dibuka dan status Terjual terlihat jelas dengan teks, bukan warna saja.
- [ ] Tidak ada tombol untuk menanyakan akun itu; diganti tautan ke akun tersedia dari game yang sama.

**US-06: Cara beli.** Sebagai pembeli, saya ingin memahami proses dan risikonya sebelum membayar.
- [ ] Menjelaskan langkah transaksi langsung dan rekber secara terpisah.
- [ ] Memuat ketentuan garansi dari penjual. **Isi belum ada; wajib sebelum rilis.**
- [ ] Menjelaskan risiko ketentuan layanan penerbit game dengan bahasa jujur.

**US-07: Bagikan akun.** Sebagai pembeli, saya ingin membagikan tautan akun ke teman.
- [ ] Setiap akun punya URL tetap yang memuat kode, mis. `/akun/ml-0012-nama-akun`.
- [ ] Pratinjau tautan menampilkan foto sampul, nama, game, harga, dan status.
- [ ] Pratinjau selalu memakai versi foto yang sudah diblur.

### Admin
**US-08: Login.** Sebagai admin, saya ingin halaman pengelolaan hanya bisa dibuka oleh saya.
- [ ] Semua halaman dan aksi admin menolak permintaan tanpa sesi yang sah, diperiksa di server.
- [ ] Setelah 5 kali gagal, percobaan dibatasi 15 menit; pesan error tidak membocorkan bagian mana yang salah.
- [ ] Tidak ada halaman pendaftaran. Ada tombol keluar, dan sesi berakhir otomatis.

**US-09: Kelola akun.** Sebagai admin, saya ingin menambah dan memperbarui akun dengan cepat.
- [ ] Bisa menambah, mengubah, mengarsipkan, memulihkan, dan menghapus akun.
- [ ] Akun baru berstatus draf sampai diterbitkan; kode akun dibuat otomatis dan unik.
- [ ] Hapus permanen meminta konfirmasi dan ikut menghapus semua fotonya.
- [ ] Formulir memperingatkan agar tidak memasukkan password, email, atau OTP, dan menolak isian berpola alamat email.

**US-10: Ubah status.** Sebagai admin, saya ingin mengganti status langsung dari daftar.
- [ ] Tersedia, Dipesan, dan Terjual bisa diubah tanpa membuka formulir.
- [ ] Perubahan terlihat oleh pembeli paling lama 1 menit kemudian dan tanggal pembaruan ikut berubah.

**US-11: Unggah foto.** Sebagai admin, saya ingin mengunggah banyak foto sekaligus.
- [ ] Bisa memilih sampai 20 foto; kemajuan dan kegagalan terlihat per foto dan bisa diulang satu per satu.
- [ ] Hanya JPEG, PNG, dan WebP sampai 10 MB; isi file diperiksa di server, bukan hanya ekstensinya.
- [ ] Urutan bisa diatur dengan seret maupun tombol naik/turun, dan satu foto dipilih sebagai sampul.
- [ ] Versi web dibuat dalam WebP/AVIF dengan thumbnail, dan metadata (termasuk lokasi) dihapus.

**US-12: Blur foto.** Sebagai admin, saya ingin menutupi ID, nickname, atau email sebelum foto terbit.
- [ ] Bisa menandai beberapa area per foto dengan sentuhan maupun mouse, lalu melihat hasilnya.
- [ ] Penutupan menyatu permanen dengan versi publik sehingga isi aslinya tidak bisa dipulihkan.
- [ ] Setiap foto harus ditandai "sudah diperiksa" sebelum akun bisa diterbitkan.
- [ ] Foto asli disimpan privat; membuka alamatnya tanpa sesi admin selalu ditolak.
- [ ] Jika blur diubah, versi publik lama dihapus dan diganti.

**US-13: Kelola game.** Sebagai admin, saya ingin menambah game lain tanpa mengubah kode.
- [ ] Bisa mengatur nama, awalan kode, daftar rank beserta urutannya, jenis login, dan atribut (teks/angka).
- [ ] Rank bersifat opsional per game.
- [ ] Game yang masih punya akun tidak bisa dihapus, hanya dinonaktifkan.

**US-14: Pengaturan.** Sebagai admin, saya ingin memperbarui informasi toko sendiri.
- [ ] Bisa mengubah nomor WhatsApp, jam balas, isi Cara beli, dan ketentuan garansi, masing-masing dengan versi Inggris yang boleh kosong.
- [ ] Nomor lokal (08…) otomatis diubah ke format internasional (628…).

**US-15: Ganti bahasa.** Sebagai pembeli, saya ingin membaca situs dalam bahasa Inggris.
- [x] Semua halaman pembeli bisa dialihkan antara Indonesia dan Inggris tanpa pindah halaman atau kehilangan saringan.
- [x] Bahasa tetap sama sampai pesan WhatsApp dan saat tautannya dibagikan, tanpa cookie.
- [x] Tulisan penjual (nama, deskripsi, langkah transaksi, garansi) tampil apa adanya dan diberi keterangan.
- [x] Admin bisa mengisi versi Inggris untuk langkah transaksi, garansi, dan tambahan privasi. Bila kosong, teks Indonesianya yang tampil.

## 6. Kebutuhan non-fungsional
- **Keamanan:** mengikuti OWASP Top 10; HTTPS, header keamanan, cookie sesi HttpOnly/Secure/SameSite, validasi di server, rahasia hanya di variabel environment.
- **Data pribadi (UU PDP):** pembeli tidak mengisi formulir apa pun. Statistik berupa hitungan tanpa cookie pelacak dan tanpa menyimpan alamat IP. Pembatasan login memakai pengenal yang di-hash dan kedaluwarsa otomatis.
- **Data terlarang:** password, email, dan OTP akun game tidak punya kolom di sistem. "Jenis login" hanya menyimpan nama metodenya, mis. "Google" atau "Moonton".
- **Aksesibilitas:** WCAG 2.2 AA, termasuk teks alternatif foto, fokus terlihat, dan area sentuh memadai.
- **Performa:** LCP ≤ 2,5 detik, INP ≤ 200 ms, CLS ≤ 0,1 di HP; foto di luar layar dimuat belakangan.
- **Tampilan:** bahasa Indonesia (halaman pembeli juga tersedia dalam bahasa Inggris), mobile-first, rapi mulai lebar 360 px. Warna mengikuti kebiasaan toko online: latar terang, netral, satu aksen untuk aksi utama. Detailnya ditentukan di `docs/DESAIN.md`.
- **Browser:** dua versi terakhir Chrome, Safari, Edge, Firefox, dan Samsung Internet.
- **Kejujuran:** tidak ada testimoni, jumlah pembeli, diskon, stok, atau hitung mundur karangan.
- **Biaya:** Rp0 per bulan di luar domain, selama di bawah batas paket gratis. Tidak boleh bergantung pada layanan yang mewajibkan kartu debit/kredit.

## 7. Integrasi & dependensi eksternal
| Kebutuhan | Usulan | Alasan |
|---|---|---|
| Hosting | Cloudflare Workers (gratis) | Pengganti Vercel Hobby, lihat di bawah |
| Database | Neon Postgres (gratis) | Sesuai permintaan; 1 GB, tidur otomatis setelah 5 menit |
| Foto publik (sudah diblur) | Cloudflare Workers KV (gratis) | 1 GB, 100.000 baca/hari, tanpa biaya trafik unduh |
| Foto asli (privat) | Neon Object Storage (gratis) | 5 GB, bucket privat, jarang diunduh |
| Kontak | Tautan WhatsApp | Tidak perlu API atau biaya |

**Mengapa bukan Vercel gratis.** Ketentuan Vercel menyatakan paket Hobby hanya untuk
"personal or non-commercial use", dan Vercel boleh menonaktifkan situs di paket itu.
AkunVault adalah toko. Paket Pro berharga US$20/bulan.

**Mengapa foto dibagi dua.** Cloudflare R2 mengharuskan proses checkout langganan, dan pemilik
tidak punya kartu. KV memuat foto publik tanpa biaya trafik. Neon memuat foto asli, tetapi tidak
dipakai untuk foto publik karena trafiknya berbagi jatah 5 GB/bulan dengan database; jika habis,
database ikut berhenti sampai periode berikutnya. Pemisahan ini juga menjauhkan foto asli dari
jalur publik.

**Terkonfirmasi.** Pemilik berhasil mendaftar di Cloudflare dan Neon tanpa kartu (24 Desember 2026).

Batas di atas dibaca dari situs resmi pada 24 Desember 2026 dan bisa berubah.

## 8. Asumsi, risiko, pertanyaan terbuka
### Asumsi
- Nomor WhatsApp berakhiran 1463 disimpan di Pengaturan, tidak ditulis di kode.
- "Rekber" berarti pihak ketiga yang disepakati bersama; website hanya mencatat pilihannya.
- Preview desain memakai gambar contoh yang ditandai jelas karena foto akun belum ada.

### Risiko
| Risiko | Dampak | Penanganan |
|---|---|---|
| Penerbit game dapat melarang jual beli akun | Akun diblokir atau ditarik setelah terjual | Penjelasan jujur di Cara beli; penjual memeriksa ketentuan tiap game |
| Admin lupa menutup data di foto | Data akun terlihat publik | Pemeriksaan wajib per foto sebelum terbit (US-12) |
| Paket gratis Workers membatasi 10 ms CPU per permintaan | Halaman berat bisa gagal | Pilih framework ringan, proses foto di browser admin, uji sejak tahap awal |
| Database tidur saat sepi | Kunjungan pertama lebih lambat | Cache halaman publik |
| KV gratis hanya 1 GB dan 1.000 tulis/hari | Unggah foto gagal saat penuh | Batas ukuran per foto, indikator kapasitas, hapus foto akun lama |
| Alamat gratis workers.dev ditujukan untuk situs yang tidak kritis bagi bisnis | Kurang cocok untuk jangka panjang | Dipakai untuk uji coba; domain sendiri sebelum rilis |
| Batas paket gratis terlampaui atau berubah | Situs terganggu | Pantau pemakaian; cadangkan data dan foto secara berkala |

### Pertanyaan terbuka
| # | Pertanyaan | Dibutuhkan sebelum |
|---|---|---|
| 2 | Ketentuan garansi: lama, yang ditanggung, yang tidak | Rilis |
| 3 | Rekber: siapa penyedianya dan siapa yang menanggung biayanya? | Rilis |
| 4 | Nama domain | Rilis |
| 5 | Screenshot akun asli, 5–10 per game | Idealnya sebelum desain |
