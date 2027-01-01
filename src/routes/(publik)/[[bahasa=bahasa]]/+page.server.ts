import { pilihBeranda } from '#lib/katalog/beranda.ts';
import { bacaRingkasan } from '#lib/server/katalog/baca.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const ringkasan = await bacaRingkasan();
	const semua = ringkasan?.akun ?? [];
	return {
		game: (ringkasan?.game ?? []).map(({ slug, nama }) => ({ slug, nama })),
		// Hanya kolom yang tampil, supaya data yang dikirim ke browser kecil.
		akun: pilihBeranda(semua).map((a) => ({
			kode: a.kode,
			slug: a.slug,
			nama: a.nama,
			namaGame: ringkasan?.game.find((g) => g.slug === a.game)?.nama ?? a.game,
			rank: a.rank,
			harga: a.harga,
			status: a.status,
			keunggulan: a.keunggulan,
			sampul: a.sampul
		})),
		adaTerjual: semua.some((a) => a.status === 'terjual')
	};
};
