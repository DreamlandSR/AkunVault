import { describe, expect, it } from 'vitest';
import { bacaAngka, rupiah, tulisUkuran } from './rupiah.ts';

describe('rupiah', () => {
	it.each([
		['1500000', 1_500_000],
		['1.500.000', 1_500_000],
		['Rp 1.500.000', 1_500_000],
		[' rp250.000 ', 250_000],
		['0', 0]
	])('membaca %s', (isian, hasil) => {
		expect(bacaAngka(isian)).toBe(hasil);
	});
	it.each(['', '1,5jt', '1.50', '1.500.00', '-5', '1500000,00', '1 500', '9'.repeat(20)])(
		'menolak "%s"',
		(isian) => {
			expect(bacaAngka(isian)).toBeNull();
		}
	);
	it('menulis dengan titik ribuan', () => {
		expect(rupiah(1_500_000)).toBe('Rp\u00a01.500.000');
	});
});

it('tulisUkuran memakai satuan yang wajar', () => {
	expect([0, 1_250_000, 999_000_000, 5_000_000_000].map(tulisUkuran)).toEqual([
		'0\u00a0MB',
		'1,3\u00a0MB',
		'999\u00a0MB',
		'5\u00a0GB'
	]);
});
