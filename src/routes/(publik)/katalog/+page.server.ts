import { bacaSaringan, saringAkun, sebutSaringan } from '#lib/katalog/saring.ts';
import type { Ringkasan } from '#lib/katalog/tipe.ts';
import { bacaRingkasan } from '#lib/server/katalog/baca.ts';
import type { PageServerLoad } from './$types';

const KOSONG: Ringkasan = { versi: 1, game: [], akun: [] };

export const load: PageServerLoad = async ({ url }) => {
	const ringkasan = (await bacaRingkasan()) ?? KOSONG;
	const saringan = bacaSaringan(url.searchParams);
	const game = ringkasan.game.find((g) => g.slug === saringan.game);
	// Rank dari game lain, misalnya sisa pilihan sebelumnya, tidak dipakai.
	if (game && !game.rank.includes(saringan.rank)) saringan.rank = '';

	const punyaRank = new Set(ringkasan.game.filter((g) => g.rank.length).map((g) => g.slug));
	const { akun, ...hasil } = saringAkun(ringkasan, saringan);
	return {
		...hasil,
		saringan: { ...saringan, hal: hasil.hal },
		aktif: sebutSaringan(saringan, game?.nama),
		game: ringkasan.game.map(({ slug, nama }) => ({ slug, nama })),
		namaGame: game?.nama ?? null,
		rank: game?.rank ?? [],
		toko: ringkasan.akun.length === 0 ? ('kosong' as const) : ('terisi' as const),
		// Hanya kolom yang tampil, supaya data yang dikirim ke browser kecil.
		akun: akun.map((a) => ({
			kode: a.kode,
			slug: a.slug,
			nama: a.nama,
			harga: a.harga,
			status: a.status,
			keunggulan: a.keunggulan,
			sampul: a.sampul,
			rank: a.rank ?? (punyaRank.has(a.game) ? 'Belum dicantumkan' : 'Tidak ada')
		}))
	};
};
