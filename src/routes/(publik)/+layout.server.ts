import { bacaToko } from '#lib/server/katalog/baca.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async () => {
	const toko = await bacaToko();
	const jam = (j: string) => j.replace(':', '.');
	return {
		kontak: toko?.nomorWa
			? { nomor: toko.nomorWa, jamBuka: toko.jamBuka, jamTutup: toko.jamTutup }
			: null,
		jamBalas: toko?.nomorWa ? `${jam(toko.jamBuka)}–${jam(toko.jamTutup)} WIB` : null,
		garansi: toko?.garansi ?? ''
	};
};
