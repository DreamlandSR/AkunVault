export const DAFTAR_STATUS = ['tersedia', 'dipesan', 'terjual'] as const;
export type StatusAkun = (typeof DAFTAR_STATUS)[number];

export type FotoPublik = { kunci: string; alt: string; lebar: number; tinggi: number };

export type GamePublik = { slug: string; nama: string; rank: string[] };

/**
 * Data untuk pembeli, disimpan di KV. Siapa pun bisa membacanya: jangan pernah menambahkan
 * kunci foto asli, id database, atau keterangan draf dan arsip di tipe-tipe ini.
 */
export type AkunRingkas = {
	kode: string;
	slug: string;
	nama: string;
	/** Slug game. */
	game: string;
	rank: string | null;
	harga: number;
	status: StatusAkun;
	unggulan: boolean;
	keunggulan: string[];
	itemLangka: string[];
	sampul: FotoPublik;
	dibuatPada: string;
	diperbaruiPada: string;
};

/** Isi beranda dan katalog. */
export type Ringkasan = { versi: 1; game: GamePublik[]; akun: AkunRingkas[] };

/** Isi halaman detail satu akun. */
export type AkunDetail = Omit<AkunRingkas, 'sampul'> & {
	namaGame: string;
	/** Game ini punya daftar rank, jadi rank null berarti belum diisi. */
	adaRank: boolean;
	catatan: string;
	jenisLogin: string[];
	/** Semua atribut gamenya. Nilai null berarti belum diisi penjual. */
	atribut: { label: string; nilai: string | null }[];
	/** Foto pertama adalah sampulnya. */
	foto: FotoPublik[];
};

export type TokoPublik = {
	nomorWa: string | null;
	jamBuka: string;
	jamTutup: string;
	caraLangsung: string;
	caraRekber: string;
	garansi: string;
	privasi: string;
	/** Kosong, atau tidak ada di data yang disebarkan sebelum isian Inggris dibuat. */
	caraLangsungEn?: string;
	caraRekberEn?: string;
	garansiEn?: string;
	privasiEn?: string;
};
