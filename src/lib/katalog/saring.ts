import { DAFTAR_STATUS, type AkunRingkas, type Ringkasan, type StatusAkun } from './tipe.ts';

export const URUTAN = ['terbaru', 'termurah', 'termahal'] as const;
export type Urutan = (typeof URUTAN)[number];

export type Saringan = {
	q: string;
	game: string | null;
	min: number | null;
	maks: number | null;
	rank: string | null;
	/** Kosong berarti bawaan: tersedia dan dipesan. */
	status: StatusAkun[];
	urut: Urutan;
	hal: number;
};

export const PER_HALAMAN = 24;
const STATUS_BAWAAN: readonly StatusAkun[] = ['tersedia', 'dipesan'];

function angka(nilai: string | null): number | null {
	if (nilai === null || !/^\d{1,12}$/.test(nilai)) return null;
	return Number(nilai);
}

/** Membaca saringan dari URL. Nilai yang tidak dikenal diabaikan, bukan menjadi error. */
export function bacaSaringan(params: URLSearchParams): Saringan {
	const urut = params.get('urut');
	return {
		q: (params.get('q') ?? '').trim().slice(0, 80),
		game: params.get('game') || null,
		min: angka(params.get('min')),
		maks: angka(params.get('maks')),
		// Rank hanya bermakna bila game dipilih.
		rank: params.get('game') ? params.get('rank') || null : null,
		status: DAFTAR_STATUS.filter((s) => params.getAll('status').includes(s)),
		urut: URUTAN.find((u) => u === urut) ?? 'terbaru',
		hal: Math.max(1, angka(params.get('hal')) ?? 1)
	};
}

function cocokTeks(akun: AkunRingkas, namaGame: string, kata: string[]): boolean {
	const teks = [akun.kode, akun.nama, namaGame, ...akun.itemLangka].join(' ').toLowerCase();
	return kata.every((k) => teks.includes(k));
}

export function saringAkun(ringkasan: Ringkasan, s: Saringan) {
	const namaGame = new Map(ringkasan.game.map((g) => [g.slug, g.nama]));
	const status = s.status.length > 0 ? s.status : STATUS_BAWAAN;
	const kata = s.q.toLowerCase().split(/\s+/).filter(Boolean);

	const hasil = ringkasan.akun.filter(
		(a) =>
			status.includes(a.status) &&
			(s.game === null || a.game === s.game) &&
			(s.rank === null || a.rank === s.rank) &&
			(s.min === null || a.harga >= s.min) &&
			(s.maks === null || a.harga <= s.maks) &&
			(kata.length === 0 || cocokTeks(a, namaGame.get(a.game) ?? '', kata))
	);

	hasil.sort((a, b) => {
		if (s.urut === 'termurah' && a.harga !== b.harga) return a.harga - b.harga;
		if (s.urut === 'termahal' && a.harga !== b.harga) return b.harga - a.harga;
		if (a.dibuatPada === b.dibuatPada) return a.kode < b.kode ? -1 : 1;
		return a.dibuatPada > b.dibuatPada ? -1 : 1;
	});

	const jumlahHalaman = Math.max(1, Math.ceil(hasil.length / PER_HALAMAN));
	const hal = Math.min(s.hal, jumlahHalaman);
	return {
		akun: hasil.slice((hal - 1) * PER_HALAMAN, hal * PER_HALAMAN),
		total: hasil.length,
		hal,
		jumlahHalaman
	};
}
