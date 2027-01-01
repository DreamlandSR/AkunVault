import { tulisanToko } from '#lib/katalog/toko.ts';
import { bacaLangkah } from '#lib/langkah.ts';
import { bacaToko } from '#lib/server/katalog/baca.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const toko = await bacaToko();
	const langkah = (nama: 'caraLangsung' | 'caraRekber') => {
		const { teks, bahasa } = tulisanToko(toko, nama, params.bahasa ?? 'id');
		return { isi: bacaLangkah(teks), bahasa };
	};
	return { langsung: langkah('caraLangsung'), rekber: langkah('caraRekber') };
};
