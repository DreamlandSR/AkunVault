import { expect, it } from 'vitest';
import { bacaLangkah } from './langkah.ts';

it('satu langkah per baris, tanpa nomor ganda dan baris kosong', () => {
	expect(
		bacaLangkah('1. Hubungi penjual\n\n2) Bayar 50%\n- Terima akun\n  * Ganti password')
	).toEqual(['Hubungi penjual', 'Bayar 50%', 'Terima akun', 'Ganti password']);
});
it('angka yang bukan nomor langkah tetap utuh', () => {
	expect(bacaLangkah('24 jam garansi\n1.500.000 dibayar dulu\n-20% tidak ada')).toEqual([
		'24 jam garansi',
		'1.500.000 dibayar dulu',
		'-20% tidak ada'
	]);
	expect(bacaLangkah('')).toEqual([]);
});
