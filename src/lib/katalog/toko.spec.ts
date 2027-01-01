import { expect, it } from 'vitest';
import type { TokoPublik } from './tipe.ts';
import { tulisanToko } from './toko.ts';

// Seperti data yang sudah tersebar sebelum isian Inggris ada.
const toko = { garansi: 'Tujuh hari', privasi: '' } as TokoPublik;

it('memakai versi Inggris bila ada, dan teks Indonesia bila kosong', () => {
	const lengkap = { ...toko, garansiEn: 'Seven days' };
	expect(tulisanToko(lengkap, 'garansi', 'en')).toEqual({ teks: 'Seven days', bahasa: 'en' });
	expect(tulisanToko(lengkap, 'garansi', 'id')).toEqual({ teks: 'Tujuh hari', bahasa: 'id' });
	for (const t of [toko, { ...toko, garansiEn: '' }])
		expect(tulisanToko(t, 'garansi', 'en')).toEqual({ teks: 'Tujuh hari', bahasa: 'id' });
	expect(tulisanToko(null, 'garansi', 'en')).toEqual({ teks: '', bahasa: 'id' });
});
