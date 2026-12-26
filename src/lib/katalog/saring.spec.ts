import { describe, expect, it } from 'vitest';
import { buatRingkasanContoh } from './contoh.ts';
import { bacaSaringan, PER_HALAMAN, saringAkun, sebutSaringan, tulisSaringan } from './saring.ts';

const ringkasan = buatRingkasanContoh(100);
const cari = (query: string) => saringAkun(ringkasan, bacaSaringan(new URLSearchParams(query)));
const semua = 'status=semua';

describe('saringAkun', () => {
	it('menyembunyikan akun terjual secara bawaan', () => {
		expect(cari('').total).toBe(90);
		expect(cari('').akun.some((a) => a.status === 'terjual')).toBe(false);
	});

	it('menampilkan akun terjual bila diminta', () => {
		expect(cari('status=terjual').total).toBe(10);
		expect(cari(semua).total).toBe(100);
	});

	it('menggabungkan game, rank, dan harga', () => {
		const { akun, total } = cari('game=mobile-legends&rank=Mythic&min=500000&maks=2000000');
		expect(total).toBeGreaterThan(0);
		expect(
			akun.every(
				(a) =>
					a.game === 'mobile-legends' &&
					a.rank === 'Mythic' &&
					a.harga >= 500_000 &&
					a.harga <= 2_000_000
			)
		).toBe(true);
	});

	it('mencari kode, nama game, dan item langka tanpa membedakan huruf besar', () => {
		expect(cari(`q=nte-0003`).akun.map((a) => a.kode)).toEqual(['NTE-0003']);
		expect(cari(`q=NEVERNESS&${semua}`).total).toBe(50);
		expect(cari(`q=langka+contoh+90-3`).akun.map((a) => a.kode)).toEqual(['ML-0046']);
	});

	it('mengurutkan berdasarkan harga dan waktu', () => {
		const murah = cari('urut=termurah').akun.map((a) => a.harga);
		expect(murah).toEqual([...murah].sort((a, b) => a - b));
		const mahal = cari('urut=termahal').akun.map((a) => a.harga);
		expect(mahal).toEqual([...mahal].sort((a, b) => b - a));
		expect(cari(semua).akun[0].kode).toBe('NTE-0050');
	});

	it('membagi halaman tanpa akun ganda dan membatasi nomor halaman', () => {
		const kode = [1, 2, 3, 4].flatMap((h) => cari(`hal=${h}`).akun.map((a) => a.kode));
		expect(new Set(kode).size).toBe(90);
		expect(cari('').akun).toHaveLength(PER_HALAMAN);
		expect(cari('hal=999').hal).toBe(4);
	});
});

const baca = (query: string) => bacaSaringan(new URLSearchParams(query));

describe('bacaSaringan', () => {
	it('mengabaikan nilai yang tidak sah', () => {
		expect(baca('min=-5&maks=abc&status=palsu&urut=acak&hal=0&rank=Epic')).toEqual({
			q: '',
			game: '',
			min: null,
			maks: null,
			rank: '',
			status: '',
			urut: 'terbaru',
			hal: 1
		});
	});

	it('menerima harga dengan titik dan awalan Rp', () => {
		expect(baca('min=500.000&maks=Rp+1.500.000')).toMatchObject({ min: 500_000, maks: 1_500_000 });
	});
});

describe('tulisSaringan', () => {
	it('menghasilkan alamat yang dibaca kembali dengan isi yang sama', () => {
		const s = baca(
			'q=a+%26+b&game=mobile-legends&min=0&maks=9&rank=Epic&status=semua&urut=termahal&hal=2'
		);
		expect(baca(tulisSaringan(s))).toEqual(s);
	});

	it('tidak menulis nilai bawaan', () => {
		expect(tulisSaringan(baca(''))).toBe('');
		expect(tulisSaringan({ ...baca('game=ml&hal=3'), hal: 1 })).toBe('?game=ml');
	});
});

describe('sebutSaringan', () => {
	it('menyebut semua saringan aktif, tanpa urutan dan halaman', () => {
		const s = baca('q=naga&game=ml&min=0&maks=500000&rank=Epic&status=terjual&urut=termurah&hal=2');
		expect(sebutSaringan(s, 'Mobile Legends')).toEqual([
			'Pencarian "naga"',
			'Game Mobile Legends',
			'Harga mulai Rp\u00a00',
			'Harga sampai Rp\u00a0500.000',
			'Rank Epic',
			'Status Terjual'
		]);
		expect(sebutSaringan(baca('urut=termurah'), undefined)).toEqual([]);
	});
});
