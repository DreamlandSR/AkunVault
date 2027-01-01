# Desain: AkunVault
Versi: 2.0 (preview disetujui 26 Desember 2026) · Versi pertama: 24 Desember 2026

## 0. Arah yang berlaku: Etalase Beludru
Pengembangan dari Label Etalase (A). Pemilik menilai versi 1 terlalu datar, serta huruf dan isiannya terlalu besar di HP.
- **Gagasan:** foto dipajang di atas alas hijau tua, seperti beludru di kotak koleksi. Label harga putih menggantung di tepinya.
- **Preview:** `docs/design/preview-v2/index.html`. Foto akun asli tidak masuk repo, jadi di salinan repo baru foto NTE-0002 kosong.
- **Beranda:** judul dan satu kalimat penjelas, satu akun unggulan, lalu akun lain dan cara beli.
- **Katalog:** baris lebar di desktop, dua kolom di HP. Seluruh kotak adalah tautan. Bila jumlahnya ganjil, akun pertama di HP tampil lebar.
- **Detail:** nilai rincian rata kiri. Isi Deskripsi dikelompokkan di bawah baris yang berakhir titik dua.
- Di HP, halaman detail tidak menampilkan kolom pencarian agar label terlihat penuh pada 360 × 640.
- Bagian 4 sampai 8 adalah catatan pemilihan arah versi 1 dan tidak lagi menjadi acuan.

## 1. Brief
- **Subjek:** akun game yang dijual satu penjual, diperlakukan sebagai barang koleksi bernilai.
- **Audiens:** gamer Indonesia, mayoritas di HP. Pengguna kedua: admin tunggal.
- **Tugas utama:** melihat isi akun dengan jelas, percaya, lalu menekan "Tanya akun ini".
- **Kesan yang dituju:** elegan, terpercaya, eksklusif.
- **Kesan yang dihindari:** ramai, murahan, neon warnet, gradien ungu-biru, glassmorphism.
- **Warna:** kebiasaan toko online, yaitu latar terang, netral, satu aksen. Mode terang saja; satu mode yang matang lebih berguna daripada dua yang setengah jadi.
- **Bahan:** belum ada logo atau foto. Logo berupa tulisan nama; foto contoh diberi tanda "Contoh".

## 2. Dunia subjek
Slot inventory, tingkat kelangkaan, label harga, label koleksi museum, nomor katalog, kaca etalase,
rak, laci brankas, nomor laci, segel, kartu koleksi, tabel statistik karakter, screenshot landscape.

## 3. Aturan yang berlaku di semua arah
- Foto tampil utuh dalam bingkai 2:1, mendekati layar HP mendatar. Bila rasionya lain, sisa ruang diisi warna polos; foto tidak dipotong.
- Warna aksen hanya untuk aksi utama dan tautan, sehingga tidak bersaing dengan warna screenshot.
- Status selalu ditulis dengan kata. Akun terjual: foto dipudarkan, kata "Terjual" jelas, tanpa tombol tanya.
- Di HP, halaman detail punya bilah bawah berisi harga dan tombol.
- Semua teks isi rata kiri, termasuk nilai rincian akun.

---

## 4. Arah A: Label Etalase
**Gagasan:** setiap akun dipajang seperti barang di etalase, dan semua fakta pentingnya ada di satu label harga yang bentuknya selalu sama.

**Warna**
| Nama | Hex | Peran |
|---|---|---|
| Putih label | `#FFFFFF` | Label, permukaan |
| Dinding etalase | `#EEF1F0` | Latar halaman |
| Tinta cetak | `#14201B` | Teks utama |
| Tinta pudar | `#52605A` | Teks sekunder |
| Hijau transaksi | `#0A6B45` | Aksi utama, tautan |
| Tepi kaca | `#CBD3CF` | Garis pemisah |

Status: Tersedia `#0A6B45`, Dipesan `#8A4B00`, Terjual `#52605A`.

**Tipografi:** Schibsted Grotesk untuk semua teks. Hurufnya tegas seperti cetakan label dan tetap terbaca kecil. Harga memakai ukuran besar dan tebal; tidak perlu font kedua.

**Layout:** satu akun unggulan memenuhi lebar layar dengan label menggantung di tepi foto (di samping pada desktop, di bawah pada HP); akun lain menyusul dalam ukuran yang berbeda-beda.

```
DESKTOP: beranda
+----------------------------------------------------------------+
| AkunVault      [Cari kode, game, atau item]   Katalog  Cara beli|
| Semua   Mobile Legends   Neverness To Everness                  |
| +------------------------------------------------------------+ |
| |                                                            | |
| |              FOTO UNGGULAN 16:9, UTUH                      | |
| |   +----------------------------+                           | |
| +---| o  ML-0001      Tersedia   |---------------------------+ |
|     |    Nama akun               |                             |
|     |    Rp harga                |                             |
|     |    3 keunggulan            |                             |
|     +----------------------------+                             |
| [FOTO BESAR + label]                  [FOTO SEDANG + label]     |
+----------------------------------------------------------------+

HP: beranda                 HP: detail
+--------------------+      +--------------------+
| AkunVault     Menu |      | < Katalog    Bagikan|
| [Cari...         ] |      | [FOTO 16:9, geser] |
| Semua  ML  NTE     |      | 1 dari 12          |
| [FOTO 16:9 utuh  ] |      +-o------------------+
| +-o--------------+ |      | ML-0001   Tersedia |
| | ML-0001        | |      | Nama akun          |
| | Nama akun      | |      | 3 keunggulan       |
| | Rp harga       | |      | Rank ........ nilai|
| +----------------+ |      | Skin ........ nilai|
| [FOTO berikutnya ] |      +--------------------+
+--------------------+      | Rp harga   [Tanya] |
                            +--------------------+
```

**Hal yang diingat:** label harga berlubang yang menempel di foto, sama di beranda, katalog, dan detail.

**Prinsip**
1. Fakta selalu ada di label, tidak pernah ditulis di atas foto.
2. Urutan isi label tidak berubah: kode, status, nama, harga, keunggulan.
3. Label menggantung di tepi foto dan tidak menutupi isinya; hanya label yang berlubang.

---

## 5. Arah B: Meja Banding
**Gagasan:** katalog dibaca seperti layar inventory, sehingga beberapa akun mudah dibandingkan baris demi baris.

**Warna**
| Nama | Hex | Peran |
|---|---|---|
| Lembar data | `#FFFFFF` | Latar |
| Slot kosong | `#F1F4F8` | Permukaan, baris terpilih |
| Teks data | `#111A27` | Teks utama |
| Teks satuan | `#536074` | Teks sekunder |
| Biru pilih | `#0B55B8` | Aksi utama, tautan, baris terpilih |
| Garis slot | `#CDD5E0` | Garis tabel |

Status: Tersedia `#17683A`, Dipesan `#8A4B00`, Terjual `#536074`.

**Tipografi:** Archivo. Versi sempitnya memuat banyak kolom angka, versi normalnya untuk teks dan judul. Satu keluarga, dua lebar.

**Layout:** desktop terbagi dua, daftar di kiri dan foto besar akun terpilih di kanan; di HP menjadi baris ringkas.

```
DESKTOP: beranda sekaligus katalog
+----------------------------------------------------------------+
| AkunVault   [Cari...]      Game v   Harga v   Rank v   Status v |
|----------------------------------+-----------------------------|
| Kode     Nama     Rank     Harga | [FOTO AKUN TERPILIH 16:9]   |
| ML-0001  ...      ...      Rp .. | [foto] [foto] [foto]        |
|>ML-0002  ...      ...      Rp .. | Nama akun                   |
| NTE-0001 ...      -        Rp .. | Atribut ............ nilai  |
| ML-0003  ...      ...    Terjual | Rp harga   [Tanya akun ini] |
+----------------------------------+-----------------------------+

HP: katalog                 HP: detail
+--------------------+      +--------------------+
| AkunVault     Cari |      | < Kembali          |
| Game v  Harga v    |      | [FOTO 16:9]        |
| [foto] ML-0001     |      | [foto][foto][foto] |
|        Nama  Rp .. |      | Nama akun          |
|--------------------|      | Rank         nilai |
| [foto] ML-0002     |      | Skin         nilai |
|        Nama  Rp .. |      | Rp harga   [Tanya] |
+--------------------+      +--------------------+
```

**Hal yang diingat:** daftar akun yang bisa dibandingkan lurus ke bawah, dengan foto berganti di sebelahnya.

**Prinsip**
1. Data yang sama selalu berada di kolom yang sama.
2. Garis hanya memisahkan baris dan panel.
3. Kepadatan boleh tinggi, tetapi area sentuh di HP minimal 48 px.

---

## 6. Arah C: Laci Brankas
**Gagasan:** toko adalah dinding laci bernomor; pembeli membuka satu laci untuk melihat isinya.

**Warna**
| Nama | Hex | Peran |
|---|---|---|
| Baja terang | `#DDE2E6` | Latar dinding |
| Isi laci | `#FFFFFF` | Permukaan terbuka |
| Angka cetak | `#1B2228` | Teks utama |
| Baja tua | `#4A555E` | Teks sekunder |
| Oranye segel | `#B03A06` | Aksi utama, tautan |
| Celah laci | `#AAB4BC` | Garis antar laci |

Status: Tersedia `#17603A`, Dipesan `#7A4300`, Terjual `#4A555E`.

**Tipografi:** Barlow Semi Condensed untuk nomor dan judul, karena bentuknya seperti angka pada pelat dan papan; Barlow untuk teks isi.

**Layout:** laci selebar layar bertumpuk per game; laci yang dibuka melebar di tempat dan menampilkan foto.

```
DESKTOP: beranda
+----------------------------------------------------------------+
| AkunVault          [Cari...]                         Cara beli  |
|================================================================|
| 0001   Mobile Legends     Nama akun        Tersedia    Rp harga |
|   +--------------------------------------+                      |
|   | FOTO 16:9 UTUH                       |  3 keunggulan        |
|   |                                      |  [Lihat isi akun]    |
|   +--------------------------------------+                      |
|================================================================|
| 0002   Mobile Legends     Nama akun        Dipesan     Rp harga |
|================================================================|
| 0001   Neverness To Everness   Nama akun   Tersedia    Rp harga |
+----------------------------------------------------------------+

HP: beranda                 HP: detail
+--------------------+      +--------------------+
| AkunVault     Cari |      | 0001         Tutup |
|====================|      | Mobile Legends     |
| 0001      Rp harga |      | [FOTO 16:9, geser] |
| Nama akun          |      | Nama akun          |
| [FOTO 16:9 utuh  ] |      | Isi laci:          |
| [Lihat isi akun  ] |      | Rank         nilai |
|====================|      | Skin         nilai |
| 0002      Rp harga |      | Rp harga   [Tanya] |
+--------------------+      +--------------------+
```

**Hal yang diingat:** kode laci besar (lengkap dengan awalan game, mis. ML-0001) dan gerakan laci terbuka saat ditekan.

**Prinsip**
1. Hanya satu laci terbuka pada satu waktu.
2. Nomor adalah elemen terbesar kedua setelah foto.
3. Gerak hanya terjadi saat pembeli membuka atau menutup laci.

---

## 7. Uji anti-slop
| Bagian yang terasa bawaan | Diganti menjadi | Alasan |
|---|---|---|
| Brankas = hitam dan emas | Baja terang (C) | Hitam-emas berlaku untuk barang mewah apa pun, dan bertentangan dengan permintaan warna toko online |
| Ruang pamer = krem dan huruf serif | Dinding abu kehijauan dan huruf label (A) | Krem-serif adalah gaya umum; label harga lebih dekat ke jual beli |
| Hero judul besar dan dua tombol | Akun unggulan langsung tampil | PRD meminta isi toko terlihat tanpa pembuka |
| Kisi kartu seragam | Ukuran beragam (A), tabel (B), laci (C) | Tiap arah punya cara melihat yang berbeda |
| Warna kelangkaan ungu/emas pada kartu | Item langka ditulis sebagai teks | Warna tambahan membuat halaman ramai dan bisa memberi kesan nilai yang tidak terbukti |

## 8. Perbandingan
Mockup: `docs/design/arah/arah-a.png`, `arah-b.png`, `arah-c.png` (semua isi contoh).

| | A. Label Etalase | B. Meja Banding | C. Laci Brankas |
|---|---|---|---|
| Kesan terkuat | Elegan, bernilai | Teliti, efisien | Eksklusif, berkarakter |
| Foto di HP | Besar | Kecil di daftar | Besar, satu per satu |
| Membandingkan banyak akun | Sedang | Paling mudah | Paling sulit |
| Cocok saat akun masih sedikit | Ya | Terasa kosong | Ya |
| Risiko | Halaman panjang saat akun banyak | Kurang terasa eksklusif | Perlu satu ketukan tambahan |

**Rekomendasi: Arah A.** Foto paling menonjol di HP, harga dan status selalu di tempat yang sama, dan tetap terlihat penuh walau akun baru sedikit. Untuk katalog yang panjang, versi labelnya diringkas.

---

## 9. Token final
Sumber: `src/lib/gaya/token.css`.

| Peran | Warna |
|---|---|
| Latar halaman, permukaan | `#F1F4F2`, `#FFFFFF` |
| Alas beludru, isian di atasnya | `#12291F`, `#1D3A2D` |
| Teks utama, teks kedua | `#14201B`, `#4C5A54` |
| Teks di atas beludru | `#F4F8F6`, `#B7C9C0` |
| Aksi utama, saat disorot | `#0A6B45`, `#07502F` |
| Status Tersedia, Dipesan, Terjual | `#07502F` di `#DDF0E6`, `#7D4300` di `#FBEAD2`, `#14201B` di `#E1E5E3` |

| Ukuran | Desktop | HP (sampai 760 px) |
|---|---|---|
| Teks isi, teks kecil | 15, 14 px | 14, 13 px |
| Judul halaman | 28 px | 20 px |
| Harga di label | 34 px | 22 px |
| Tombol dan isian | 42 px | 40 px |

Di iPhone, huruf isian tetap 16 px karena Safari memperbesar halaman bila lebih kecil.

## 10. Aturan komponen
- **Alas beludru** (`.alas`, `.beludru`): hanya di belakang kepala halaman, foto utama, dan judul katalog. Garis fokus di atasnya putih.
- **Bayangan:** `--bayang-1` untuk lembar di atas latar, `--bayang-2` untuk yang menumpang di tepi alas. Tidak untuk hiasan lain.
- **Tombol utama** (hijau penuh): satu per tampilan, untuk aksi terpenting. **Tombol kedua** (garis tepi): aksi pendukung, termasuk "Tanya ketersediaan" saat status Dipesan. Hapus permanen memakai warna galat dan selalu meminta konfirmasi.
- **Tautan:** hijau dan bergaris bawah di dalam teks; navigasi tanpa garis kecuali halaman aktif.
- **Label harga:** hanya untuk akun unggulan dan halaman detail. Urutan: kode, status, nama, harga, keunggulan. Tali mendatar di atas 1000 px, tegak di bawahnya. Harga mulai Rp 10.000.000 memakai ukuran lebih kecil.
- **Status:** titik dan kata, tidak pernah warna saja.
- **Cara transaksi:** dua kotak; seluruh kotak bisa ditekan.
- **Bilah harga di HP:** harga, status, jam balas, dan tombol. Akun Terjual memakai tautan "Lihat akun tersedia".
- **Foto layar penuh:** latar tinta cetak, tombol berupa kata, tanpa animasi buka. Bilah dan tombol tidak menutupi foto.
- **Foto:** `object-fit: contain`, `height: auto`, tidak pernah dipotong. Tidak ada teks di atasnya.
- **Form:** label di atas isian, pesan error tepat di bawahnya dan dihubungkan dengan `aria-describedby`.
- **Halaman bacaan** (Cara beli, Privasi): satu kolom selebar `--lebar-baca`, kelas `.dokumen`.
- **Kosong:** sebutkan keadaannya dan beri satu aksi.
- **Pengalih bahasa:** kotak bergaris tepi di ujung navigasi, berisi kode bahasa tujuan (EN atau ID). Tanpa bendera.
- **Ikon:** tidak ada. Semua aksi memakai kata.
- **Admin:** memakai token dan komponen yang sama, tanpa beludru dan label gantung.

## 11. Aturan penulisan UI
- Huruf kapital hanya di awal kalimat dan nama. Tombol berupa kata kerja: "Simpan akun", "Terbitkan", "Tandai sudah diperiksa".
- Nama aksi tetap sama dari tombol sampai pesan hasilnya: "Terbitkan" menghasilkan "Akun diterbitkan".
- Pesan error menyebut masalah dan cara memperbaikinya.
- Data yang belum ada ditulis "Belum dicantumkan". Harga ditulis `Rp 1.250.000`, atau `Rp 1,250,000` di versi Inggris.

## 12. Larangan
Hitam-emas, gradien, glassmorphism, warna kelangkaan, emoji sebagai ikon, animasi masuk saat digulir, teks di atas foto, dan angka atau testimoni karangan.

## 13. Checklist per halaman
- [ ] Cocok dengan preview di 390 dan 1440 px
- [ ] Tidak melebar di 360 px
- [ ] Kontras dan axe lolos
- [ ] Bisa dipakai dengan keyboard, fokus terlihat
- [ ] `prefers-reduced-motion` dihormati
- [ ] Rasio foto benar dan tidak ada yang terpotong
