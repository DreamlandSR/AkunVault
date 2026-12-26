import { expect, it } from 'vitest';
import { buatD1Uji } from './db/d1-uji.ts';
import { bacaHitungan, tambahHitungan, tanggalWib } from './hitungan.ts';

it('tanggal mengikuti WIB, bukan UTC', () => {
	expect(tanggalWib(new Date('2026-12-24T16:59:59Z'))).toBe('2026-12-24');
	expect(tanggalWib(new Date('2026-12-24T17:00:00Z'))).toBe('2026-12-25');
});

it('menjumlah kunjungan dan klik per akun dalam rentang hari', async () => {
	const d1 = buatD1Uji();
	const kini = new Date('2026-12-30T05:00:00Z');
	const lalu = (hari: number) => new Date(kini.getTime() - hari * 86_400_000);
	await tambahHitungan(d1, 'ML-0001', 'kunjungan', kini);
	await tambahHitungan(d1, 'ML-0001', 'kunjungan', kini);
	await tambahHitungan(d1, 'ML-0001', 'klik_wa', kini);
	await tambahHitungan(d1, 'NTE-0001', 'kunjungan', lalu(29));
	await tambahHitungan(d1, 'NTE-0001', 'kunjungan', lalu(30));
	expect(await bacaHitungan(d1, 30, kini)).toEqual([
		{ kode: 'ML-0001', kunjungan: 2, klik: 1 },
		{ kode: 'NTE-0001', kunjungan: 1, klik: 0 }
	]);
});
