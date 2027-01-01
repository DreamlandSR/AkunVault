import type { StatusAkun } from '../katalog/tipe.ts';
import type { CaraTransaksi } from '../whatsapp.ts';
import type { Bahasa } from './bahasa.ts';

// Teks pendek halaman pembeli. Teks panjang Cara beli dan Kebijakan privasi ada di halamannya.
const id = {
	status: { tersedia: 'Tersedia', dipesan: 'Dipesan', terjual: 'Terjual' } as Record<
		StatusAkun,
		string
	>,
	lihatIsi: 'Lihat isi akun',
	katalog: 'Katalog',
	caraBeli: 'Cara beli',
	privasi: 'Kebijakan privasi',
	/** Hanya di versi Inggris: tulisan penjual tampil apa adanya. */
	tulisanPenjual: '',

	kerangka: {
		lewati: 'Langsung ke isi',
		cari: 'Cari akun',
		contohCari: 'Cari kode, game, atau item',
		utama: 'Utama',
		kaki: 'Kaki',
		tentang: 'AkunVault menjual akun milik satu penjual.',
		dibalas: (jam: string) => `Pertanyaan dibalas lewat WhatsApp pukul ${jam}.`
	},
	galat: {
		tidakAda: 'Tidak ditemukan',
		gangguan: 'Gangguan',
		judulTidakAda: 'Halaman tidak ditemukan',
		judulGangguan: 'Halaman gagal dibuka',
		isiTidakAda: 'Alamatnya salah atau halamannya sudah dihapus.',
		server: 'Server sedang terganggu. Tunggu sebentar, lalu coba lagi.',
		keBeranda: 'Ke beranda',
		cobaLagi: 'Coba lagi'
	},
	beranda: {
		judul: 'Akun game yang dijual',
		keterangan: 'Lihat isi akun game lewat fotonya, bandingkan harganya, lalu tanya penjualnya.',
		pembuka: 'Lihat isinya lewat foto, lalu tanya penjualnya di WhatsApp.',
		pilihGame: 'Pilih game',
		semuaGame: 'Semua',
		lain: 'Akun lainnya',
		semua: 'Lihat semua di katalog',
		langkah: [
			'Pilih akun dan lihat semua fotonya.',
			'Pilih cara transaksi: langsung dengan penjual, atau lewat rekber yang disepakati bersama.',
			'Tekan "Tanya akun ini". WhatsApp terbuka dengan kode dan nama akun yang sudah terisi.'
		],
		garansi: 'Garansi:',
		tanpaGaransi: 'Ketentuan garansi belum diisi oleh penjual.',
		larangan: 'Penerbit game dapat melarang jual beli akun.',
		bacaRisiko: 'Baca cara beli lengkap dan risikonya',
		sebelumBayar: 'sebelum membayar.'
	},
	kosong: {
		terjual: 'Semua akun sudah terjual',
		isiTerjual: 'Belum ada akun baru. Akun yang sudah terjual masih bisa dilihat isinya.',
		lihatTerjual: 'Lihat akun yang terjual',
		belumAda: 'Belum ada akun yang dijual',
		isiBelumAda: 'Akun akan tampil di sini setelah diterbitkan penjual.',
		sementara: 'Sementara itu, baca cara belinya.',
		bacaCara: 'Baca cara beli'
	},
	daftar: {
		judulGame: (nama: string) => `Akun ${nama}`,
		keterangan: 'Bandingkan harga, rank, dan status semua akun game yang dijual di AkunVault.',
		jumlah: (n: number, tulisan: string) => `${tulisan} akun`,
		hapusSaringan: 'Hapus semua saringan',
		tidakCocok: 'Tidak ada akun yang cocok',
		dipakai: 'Saringan yang dipakai:',
		halamanKatalog: 'Halaman katalog',
		sebelumnya: 'Sebelumnya',
		berikutnya: 'Berikutnya',
		halaman: (ke: number, dari: number) => `Halaman ${ke} dari ${dari}`
	},
	saring: {
		judul: 'Saring dan urutkan',
		aktif: (n: number) => ` (${n} aktif)`,
		buka: 'Buka',
		tutup: 'Tutup',
		game: 'Game',
		semuaGame: 'Semua game',
		harga: 'Harga (Rp)',
		hargaDari: 'Harga dari',
		hargaSampai: 'Harga sampai',
		dari: 'Dari',
		sampai: 'Sampai',
		hargaSalah: 'Tulis angka saja, misalnya 500000.',
		rank: 'Rank',
		semuaRank: 'Semua rank',
		tanpaRank: 'Tidak ada rank',
		pilihGameDulu: 'Pilih game dulu',
		status: 'Status',
		belumTerjual: 'Belum terjual',
		semuaStatus: 'Semua status',
		urutkan: 'Urutkan',
		terbaru: 'Terbaru',
		termurah: 'Harga terendah',
		termahal: 'Harga tertinggi',
		terapkan: 'Terapkan'
	},
	sebut: {
		cari: (q: string) => `Pencarian "${q}"`,
		game: (nama: string) => `Game ${nama}`,
		min: (harga: string) => `Harga mulai ${harga}`,
		maks: (harga: string) => `Harga sampai ${harga}`,
		rank: (r: string) => `Rank ${r}`,
		status: (s: string) => `Status ${s}`
	},
	akun: {
		belum: 'Belum dicantumkan',
		keterangan: (isi: string) => `${isi}. Lihat foto dan isi akunnya.`,
		kembali: 'Kembali ke katalog',
		bagikan: 'Bagikan',
		disalin: 'Tautan disalin.',
		gagalSalin: 'Tautan gagal disalin. Salin dari kolom alamat browser.',
		sudahTerjual: 'Akun ini sudah terjual dan tidak bisa dipesan.',
		lihatTersedia: 'Lihat akun tersedia',
		tanya: 'Tanya akun ini',
		tanyaDipesan: 'Tanya ketersediaan',
		caraTransaksi: 'Cara transaksi',
		cara: { Langsung: 'Langsung', Rekber: 'Rekber' } as Record<CaraTransaksi, string>,
		dibalas: (jam: string) => `Dibalas pukul ${jam}.`,
		diLuarJam: 'Sekarang di luar jam balas, jadi balasan menyusul.',
		bilaDiLuar: 'Di luar jam itu, balasan menyusul.',
		bacaRisiko: 'Baca cara beli dan risikonya',
		tanpaNomor: 'Penjual belum mencantumkan nomor WhatsApp.',
		isi: 'Isi akun',
		deskripsi: 'Deskripsi',
		catatan: 'Catatan penjual',
		jenisLogin: 'Jenis login',
		diperbarui: 'Diperbarui',
		menyusul: 'balasan menyusul',
		dibalasSingkat: (jam: string) => `dibalas ${jam}`,
		/** Nama atribut bawaan. Atribut lain tampil seperti yang ditulis admin. */
		atribut: {} as Record<string, string>,
		pesan: (kode: string, nama: string, cara: string) =>
			`Halo, saya mau tanya akun ${kode} (${nama}). Cara transaksi: ${cara}.`
	},
	foto: {
		daftar: 'Foto akun',
		judul: (kode: string) => `Foto akun ${kode}`,
		alt: (n: number, kode: string) => `Foto ${n} dari akun ${kode}`,
		perbesar: (n: number, alt: string) => `Perbesar foto ${n}: ${alt}`,
		tampilkan: (n: number) => `Tampilkan foto ${n}`,
		hitung: (n: number, dari: number) => `Foto ${n} dari ${dari}.`,
		petunjuk: 'Geser untuk foto lain, tekan untuk memperbesar.',
		petunjukSatu: 'Tekan foto untuk memperbesar.',
		pemisah: ' dari ',
		gagal: 'Foto gagal dimuat. Periksa internet, lalu coba lagi.',
		tutup: 'Tutup',
		besarkan: 'Perbesar',
		paskan: 'Paskan layar',
		sebelumnya: 'Sebelumnya',
		berikutnya: 'Berikutnya'
	}
};

const en: typeof id = {
	status: { tersedia: 'Available', dipesan: 'Reserved', terjual: 'Sold' },
	lihatIsi: 'View account',
	katalog: 'Catalog',
	caraBeli: 'How to buy',
	privasi: 'Privacy policy',
	tulisanPenjual: 'Shown as the seller wrote it, not translated.',

	kerangka: {
		lewati: 'Skip to content',
		cari: 'Search accounts',
		contohCari: 'Search code, game, or item',
		utama: 'Main',
		kaki: 'Footer',
		tentang: 'AkunVault sells accounts from a single seller.',
		dibalas: (jam) => `Questions are answered on WhatsApp, ${jam}.`
	},
	galat: {
		tidakAda: 'Not found',
		gangguan: 'Error',
		judulTidakAda: 'Page not found',
		judulGangguan: 'This page could not be opened',
		isiTidakAda: 'The address is wrong or the page has been removed.',
		server: 'The server is having trouble. Wait a moment, then try again.',
		keBeranda: 'Go to home page',
		cobaLagi: 'Try again'
	},
	beranda: {
		judul: 'Game accounts for sale',
		keterangan: 'See what each game account contains, compare prices, then ask the seller.',
		pembuka: 'Look through the photos, then ask the seller on WhatsApp.',
		pilihGame: 'Choose a game',
		semuaGame: 'All',
		lain: 'More accounts',
		semua: 'See all in the catalog',
		langkah: [
			'Choose an account and look at all its photos.',
			'Choose how to pay: directly to the seller, or through an escrow service you both agree on.',
			'Press "Ask the seller". WhatsApp opens with the account code and name filled in.'
		],
		garansi: 'Warranty:',
		tanpaGaransi: 'The seller has not added warranty terms yet.',
		larangan: 'Game publishers may forbid buying and selling accounts.',
		bacaRisiko: 'Read the full buying steps and risks',
		sebelumBayar: 'before you pay.'
	},
	kosong: {
		terjual: 'All accounts have been sold',
		isiTerjual: 'There are no new accounts yet. You can still look at the ones already sold.',
		lihatTerjual: 'See sold accounts',
		belumAda: 'No accounts for sale yet',
		isiBelumAda: 'Accounts will appear here once the seller publishes them.',
		sementara: 'In the meantime, read how to buy.',
		bacaCara: 'Read how to buy'
	},
	daftar: {
		judulGame: (nama) => `${nama} accounts`,
		keterangan: 'Compare the price, rank, and status of every game account sold on AkunVault.',
		jumlah: (n, tulisan) => `${tulisan} ${n === 1 ? 'account' : 'accounts'}`,
		hapusSaringan: 'Clear all filters',
		tidakCocok: 'No accounts match',
		dipakai: 'Filters in use:',
		halamanKatalog: 'Catalog pages',
		sebelumnya: 'Previous',
		berikutnya: 'Next',
		halaman: (ke, dari) => `Page ${ke} of ${dari}`
	},
	saring: {
		judul: 'Filter and sort',
		aktif: (n) => ` (${n} active)`,
		buka: 'Open',
		tutup: 'Close',
		game: 'Game',
		semuaGame: 'All games',
		harga: 'Price (Rp)',
		hargaDari: 'Price from',
		hargaSampai: 'Price to',
		dari: 'From',
		sampai: 'To',
		hargaSalah: 'Use numbers only, for example 500000.',
		rank: 'Rank',
		semuaRank: 'All ranks',
		tanpaRank: 'No ranks',
		pilihGameDulu: 'Choose a game first',
		status: 'Status',
		belumTerjual: 'Not sold',
		semuaStatus: 'All statuses',
		urutkan: 'Sort by',
		terbaru: 'Newest',
		termurah: 'Lowest price',
		termahal: 'Highest price',
		terapkan: 'Apply'
	},
	sebut: {
		cari: (q) => `Search "${q}"`,
		game: (nama) => `Game ${nama}`,
		min: (harga) => `Price from ${harga}`,
		maks: (harga) => `Price up to ${harga}`,
		rank: (r) => `Rank ${r}`,
		status: (s) => `Status ${s}`
	},
	akun: {
		belum: 'Not stated',
		keterangan: (isi) => `${isi}. See the photos and what the account contains.`,
		kembali: 'Back to catalog',
		bagikan: 'Share',
		disalin: 'Link copied.',
		gagalSalin: 'The link could not be copied. Copy it from the address bar.',
		sudahTerjual: 'This account has been sold and can no longer be ordered.',
		lihatTersedia: 'See available accounts',
		tanya: 'Ask the seller',
		tanyaDipesan: 'Ask if available',
		caraTransaksi: 'How to pay',
		cara: { Langsung: 'Direct', Rekber: 'Escrow' },
		dibalas: (jam) => `Replies ${jam}.`,
		diLuarJam: 'It is outside these hours now, so the reply will come later.',
		bilaDiLuar: 'Outside these hours, the reply will come later.',
		bacaRisiko: 'Read how to buy and the risks',
		tanpaNomor: 'The seller has not added a WhatsApp number yet.',
		isi: 'Account details',
		deskripsi: 'Description',
		catatan: 'Seller notes',
		jenisLogin: 'Login type',
		diperbarui: 'Updated',
		menyusul: 'reply comes later',
		dibalasSingkat: (jam) => `replies ${jam}`,
		atribut: { Karakter: 'Characters' },
		pesan: (kode, nama, cara) =>
			`Hi, I would like to ask about account ${kode} (${nama}). Payment: ${cara}.`
	},
	foto: {
		daftar: 'Account photos',
		judul: (kode) => `Photos of account ${kode}`,
		alt: (n, kode) => `Photo ${n} of account ${kode}`,
		perbesar: (n, alt) => `Enlarge photo ${n}: ${alt}`,
		tampilkan: (n) => `Show photo ${n}`,
		hitung: (n, dari) => `Photo ${n} of ${dari}.`,
		petunjuk: 'Swipe for more photos, press to enlarge.',
		petunjukSatu: 'Press the photo to enlarge it.',
		pemisah: ' of ',
		gagal: 'The photo could not be loaded. Check your connection, then try again.',
		tutup: 'Close',
		besarkan: 'Zoom in',
		paskan: 'Fit to screen',
		sebelumnya: 'Previous',
		berikutnya: 'Next'
	}
};

export const KAMUS: Record<Bahasa, typeof id> = { id, en };
