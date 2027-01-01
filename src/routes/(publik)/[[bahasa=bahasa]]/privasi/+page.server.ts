import { tulisanToko } from '#lib/katalog/toko.ts';
import { bacaToko } from '#lib/server/katalog/baca.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => ({
	tambahan: tulisanToko(await bacaToko(), 'privasi', params.bahasa ?? 'id')
});
