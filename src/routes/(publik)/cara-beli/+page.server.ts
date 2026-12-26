import { bacaLangkah } from '#lib/langkah.ts';
import { bacaToko } from '#lib/server/katalog/baca.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const toko = await bacaToko();
	return {
		langsung: bacaLangkah(toko?.caraLangsung ?? ''),
		rekber: bacaLangkah(toko?.caraRekber ?? '')
	};
};
