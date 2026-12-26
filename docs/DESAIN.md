# Desain: AkunVault
Versi: 1.0 (preview disetujui 24 Desember 2026) · Tanggal: 24 Desember 2026

## 0. Arah terpilih
**Label Etalase (A) dengan katalog Meja Banding (B)**, dipilih pemilik pada 24 Desember 2026.
- Beranda, detail, warna, huruf, dan label mengikuti arah A.
- Katalog desktop: tabel banding dengan foto dan label akun terpilih di samping. Katalog HP: daftar ringkas.
- Preview: `docs/design/preview/index.html`. Token dan komponen: `docs/design/preview/desain.css`.
- Di HP, halaman detail tidak menampilkan kolom pencarian agar label terlihat penuh pada 360 × 640.
- Saringan harga di aplikasi berupa dua isian, dari dan sampai, sesuai PRD; preview memakai pilihan rentang.
- Preview katalog memakai "Semua status" untuk memperlihatkan akun Terjual. Di aplikasi, bawaannya Tersedia dan Dipesan sesuai PRD.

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
- Foto tampil utuh dalam bingkai 16:9. Bila rasionya lain, sisa ruang diisi warna polos; foto tidak dipotong.
- Warna aksen hanya untuk aksi utama dan tautan, sehingga tidak bersaing dengan warna screenshot.
- Status selalu ditulis dengan kata. Akun terjual: foto dipudarkan, kata "Terjual" jelas, tanpa tombol tanya.
- Di HP, halaman detail punya bilah bawah berisi harga dan tombol.
- Semua teks isi rata kiri. Harga dan angka dalam tabel rata kanan.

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
Sumber: `docs/design/preview/desain.css`. Di aplikasi disalin ke `src/lib/gaya/token.css` sebagai variabel CSS biasa.

```css
:root {
  /* Warna */
  --warna-latar: #EEF1F0;       /* Dinding etalase */
  --warna-permukaan: #FFFFFF;   /* Putih label */
  --warna-teks: #14201B;        /* Tinta cetak */
  --warna-teks-2: #52605A;      /* Tinta pudar */
  --warna-aksen: #0A6B45;       /* Hijau transaksi */
  --warna-aksen-tua: #07502F;   /* Hijau transaksi, saat disorot */
  --warna-garis: #CBD3CF;       /* Tepi kaca, pemisah */
  --warna-tepi: #6F7D76;        /* Tepi isian dan tali label */
  --warna-pilih: #DCE9E3;       /* Baris katalog terpilih */
  --warna-dipesan: #8A4B00;
  --warna-error: #A3231B;
  --warna-fokus: #14201B;
  /* Tipografi */
  --font: "Schibsted Grotesk", system-ui, sans-serif;
  --ukuran-1: 0.9375rem;  /* 15 */
  --ukuran-2: 1rem;       /* 16 */
  --ukuran-3: 1.25rem;    /* 20 */
  --ukuran-4: 1.625rem;   /* 26 */
  --ukuran-5: 2rem;       /* 32 */
  --ukuran-6: 2.375rem;   /* 38 */
  /* Spasi, radius, lebar */
  --s-1: 4px; --s-2: 8px; --s-3: 12px; --s-4: 16px; --s-5: 24px; --s-6: 32px; --s-7: 48px; --s-8: 64px;
  --radius: 3px;
  --lebar-konten: 1280px;
  --lebar-baca: 65ch;
}
```

## 10. Aturan komponen
- **Tombol utama** (hijau penuh): satu per tampilan, untuk aksi terpenting. **Tombol kedua** (garis tepi): aksi pendukung, termasuk "Tanya ketersediaan" saat status Dipesan. Hapus permanen memakai warna galat dan selalu meminta konfirmasi.
- **Tautan:** hijau dan bergaris bawah di dalam teks; navigasi tanpa garis kecuali halaman aktif.
- **Label harga:** hanya untuk akun. Urutan: kode, status, nama, harga, keunggulan. Tali selalu menempel ke foto.
- **Label utama di beranda:** di samping foto mulai 1001 px, di bawahnya bila lebih sempit. Harga mulai Rp 10.000.000 memakai ukuran lebih kecil agar tidak terpotong.
- **Katalog:** di atas 1000 px memakai tabel banding; di bawahnya daftar ringkas.
- **Bilah harga di HP:** status, harga, tombol, dan jam balas di bawahnya. Akun Terjual memakai tautan "Lihat akun tersedia".
- **Foto layar penuh:** latar tinta cetak, tombol berupa kata, tanpa animasi buka. Bilah dan tombol tidak menutupi foto.
- **Foto:** `object-fit: contain` dalam bingkai 16:9, `height: auto`, tidak pernah dipotong.
- **Form:** label di atas isian, pesan error tepat di bawahnya dan dihubungkan dengan `aria-describedby`.
- **Halaman bacaan** (Cara beli, Privasi): satu kolom selebar `--lebar-baca`, kelas `.dokumen`.
- **Kosong:** sebutkan keadaannya dan beri satu aksi.
- **Ikon:** tidak ada. Semua aksi memakai kata.
- **Admin:** memakai token dan komponen yang sama, lebih padat, tanpa label gantung.

## 11. Aturan penulisan UI
- Huruf kapital hanya di awal kalimat dan nama. Tombol berupa kata kerja: "Simpan akun", "Terbitkan", "Tandai sudah diperiksa".
- Nama aksi tetap sama dari tombol sampai pesan hasilnya: "Terbitkan" menghasilkan "Akun diterbitkan".
- Pesan error menyebut masalah dan cara memperbaikinya.
- Data yang belum ada ditulis "Belum dicantumkan". Harga ditulis `Rp 1.250.000`.

## 12. Larangan
Hitam-emas, gradien, glassmorphism, bayangan pada kartu, warna kelangkaan, emoji sebagai ikon, animasi masuk saat digulir, teks di atas foto, dan angka atau testimoni karangan.

## 13. Checklist per halaman
- [ ] Cocok dengan preview di 390 dan 1440 px
- [ ] Tidak melebar di 360 px
- [ ] Kontras dan axe lolos
- [ ] Bisa dipakai dengan keyboard, fokus terlihat
- [ ] `prefers-reduced-motion` dihormati
- [ ] Rasio foto benar dan tidak ada yang terpotong
