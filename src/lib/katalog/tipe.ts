export const DAFTAR_STATUS = ['tersedia', 'dipesan', 'terjual'] as const;
export type StatusAkun = (typeof DAFTAR_STATUS)[number];

export type FotoPublik = { kunci: string; alt: string; lebar: number; tinggi: number };

export type GamePublik = { slug: string; nama: string; rank: string[] };

/** Data akun yang aman dibaca siapa pun. Jangan tambahkan kunci foto asli di sini. */
export type AkunPublik = {
	kode: string;
	slug: string;
	nama: string;
	game: string;
	rank: string | null;
	harga: number;
	status: StatusAkun;
	unggulan: boolean;
	keunggulan: string[];
	itemLangka: string[];
	jenisLogin: string[];
	atribut: { label: string; nilai: string }[];
	foto: FotoPublik[];
	dibuatPada: string;
	diperbaruiPada: string;
};

export type Snapshot = { versi: 1; game: GamePublik[]; akun: AkunPublik[] };
