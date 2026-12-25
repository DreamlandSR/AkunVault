import type { IsianMentah } from './akun.ts';

/** Membaca formulir akun apa adanya; pemeriksaannya di periksaIsian. */
export function bacaFormulirAkun(data: FormData): IsianMentah {
	const teks = (n: string) => {
		const nilai = data.get(n);
		return typeof nilai === 'string' ? nilai : '';
	};
	const semua = (n: string) => data.getAll(n).filter((x) => typeof x === 'string');
	return {
		nama: teks('nama'),
		harga: teks('harga'),
		rankId: teks('rankId'),
		keunggulan: semua('keunggulan'),
		itemLangka: teks('itemLangka'),
		catatan: teks('catatan'),
		unggulan: teks('unggulan') === 'ya',
		atribut: Object.fromEntries(
			[...data.keys()]
				.filter((k) => k.startsWith('atribut-'))
				.map((k) => [k.slice('atribut-'.length), teks(k)])
		),
		login: semua('login')
	};
}
