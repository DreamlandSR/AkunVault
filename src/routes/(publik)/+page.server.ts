import { pilihBeranda } from '#lib/katalog/beranda.ts';
import { bacaRingkasan } from '#lib/server/katalog/baca.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const ringkasan = await bacaRingkasan();
	const semua = ringkasan?.akun ?? [];
	return {
		game: (ringkasan?.game ?? []).map(({ slug, nama }) => ({ slug, nama })),
		// Hanya kolom yang tampil, supaya data yang dikirim ke browser kecil.
		akun: pilihBeranda(semua).map(({ kode, slug, nama, harga, status, keunggulan, sampul }) => ({
			kode,
			slug,
			nama,
			harga,
			status,
			keunggulan,
			sampul
		})),
		adaTerjual: semua.some((a) => a.status === 'terjual')
	};
};
