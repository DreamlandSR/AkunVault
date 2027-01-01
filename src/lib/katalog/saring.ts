import { bacaAngka, rupiah } from '../rupiah.ts';
import type { Bahasa } from '../bahasa/bahasa.ts';
import { KAMUS } from '../bahasa/kamus.ts';
import { DAFTAR_STATUS, type AkunRingkas, type Ringkasan, type StatusAkun } from './tipe.ts';

export const URUTAN = ['terbaru', 'termurah', 'termahal'] as const;
export type Urutan = (typeof URUTAN)[number];

export type Saringan = {
	q: string;
	/** Slug game. */
	game: string;
	min: number | null;
	maks: number | null;
	rank: string;
	/** Kosong berarti bawaan: tersedia dan dipesan. */
	status: StatusAkun | 'semua' | '';
	urut: Urutan;
	hal: number;
};

export const PER_HALAMAN = 24;
export const MAKS_CARI = 80;

/** Harga di saringan boleh memakai pemisah Indonesia (1.500.000) atau Inggris (1,500,000). */
export const bacaHarga = (isian: string) =>
	bacaAngka(/^\D*\d{1,3}(,\d{3})+$/.test(isian.trim()) ? isian.replaceAll(',', '.') : isian);

/** Membaca saringan dari URL. Nilai yang tidak dikenal diabaikan, bukan menjadi error. */
export function bacaSaringan(params: URLSearchParams): Saringan {
	const teks = (nama: string) => (params.get(nama) ?? '').trim().slice(0, MAKS_CARI);
	const status = params.get('status');
	const urut = params.get('urut');
	const game = teks('game');
	return {
		q: teks('q'),
		game,
		min: bacaHarga(teks('min')),
		maks: bacaHarga(teks('maks')),
		// Rank hanya bermakna bila game dipilih.
		rank: game ? teks('rank') : '',
		status: status === 'semua' ? status : (DAFTAR_STATUS.find((s) => s === status) ?? ''),
		urut: URUTAN.find((u) => u === urut) ?? 'terbaru',
		hal: Math.max(1, bacaAngka(teks('hal')) ?? 1)
	};
}

/** Kebalikan bacaSaringan: "?game=…", atau teks kosong. Nilai bawaan tidak ditulis. */
export function tulisSaringan(s: Partial<Saringan>): string {
	const params = new URLSearchParams();
	for (const nama of ['q', 'game', 'min', 'maks', 'rank', 'status', 'urut', 'hal'] as const) {
		const nilai = s[nama];
		if (nilai === undefined || nilai === null || nilai === '') continue;
		if (nilai === 'terbaru' || (nama === 'hal' && nilai === 1)) continue;
		params.set(nama, String(nilai));
	}
	const isi = params.toString();
	return isi && `?${isi}`;
}

/** Saringan yang sedang dipakai, dalam kata-kata. Urutan dan halaman bukan saringan. */
export function sebutSaringan(
	s: Saringan,
	namaGame: string | undefined,
	bahasa: Bahasa = 'id'
): string[] {
	const { sebut, saring, status } = KAMUS[bahasa];
	return [
		s.q && sebut.cari(s.q),
		s.game && sebut.game(namaGame ?? s.game),
		s.min !== null && sebut.min(rupiah(s.min, bahasa)),
		s.maks !== null && sebut.maks(rupiah(s.maks, bahasa)),
		s.rank && sebut.rank(s.rank),
		s.status && (s.status === 'semua' ? saring.semuaStatus : sebut.status(status[s.status]))
	].filter((x) => typeof x === 'string' && x !== '') as string[];
}

function cocokTeks(akun: AkunRingkas, namaGame: string, kata: string[]): boolean {
	const teks = [akun.kode, akun.nama, namaGame, ...akun.itemLangka].join(' ').toLowerCase();
	return kata.every((k) => teks.includes(k));
}

function cocokStatus(status: StatusAkun, diminta: Saringan['status']): boolean {
	if (diminta === '') return status !== 'terjual';
	return diminta === 'semua' || status === diminta;
}

export function saringAkun(ringkasan: Ringkasan, s: Saringan) {
	const namaGame = new Map(ringkasan.game.map((g) => [g.slug, g.nama]));
	const kata = s.q.toLowerCase().split(/\s+/).filter(Boolean);

	const hasil = ringkasan.akun.filter(
		(a) =>
			cocokStatus(a.status, s.status) &&
			(!s.game || a.game === s.game) &&
			(!s.rank || a.rank === s.rank) &&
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
