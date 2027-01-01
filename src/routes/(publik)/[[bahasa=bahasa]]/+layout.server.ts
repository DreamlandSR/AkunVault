import { tulisanToko } from '#lib/katalog/toko.ts';
import { bacaToko } from '#lib/server/katalog/baca.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ params }) => {
	const toko = await bacaToko();
	const inggris = params.bahasa === 'en';
	const jam = (j: string) => (inggris ? j : j.replace(':', '.'));
	return {
		kontak: toko?.nomorWa
			? { nomor: toko.nomorWa, jamBuka: toko.jamBuka, jamTutup: toko.jamTutup }
			: null,
		jamBalas: toko?.nomorWa
			? `${jam(toko.jamBuka)}–${jam(toko.jamTutup)} WIB${inggris ? ' (GMT+7)' : ''}`
			: null,
		garansi: tulisanToko(toko, 'garansi', params.bahasa ?? 'id')
	};
};
