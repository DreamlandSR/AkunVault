// Halaman ukur sementara untuk T-01. Dihapus saat T-10 (katalog) selesai.
// Tanpa kunci KV "uji:snapshot", halaman ini selalu 404.
import { env } from 'cloudflare:workers';
import { error } from '@sveltejs/kit';
import { bacaSaringan, saringAkun } from '#lib/katalog/saring.ts';
import type { Snapshot } from '#lib/katalog/tipe.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const snapshot = await env.KV.get<Snapshot>('uji:snapshot', 'json');
	if (!snapshot) error(404, 'Halaman tidak ditemukan');
	const hasil = saringAkun(snapshot, bacaSaringan(url.searchParams));
	return {
		...hasil,
		// Hanya kolom yang dipakai daftar, supaya data yang dikirim ke browser kecil.
		akun: hasil.akun.map(({ kode, slug, nama, rank, harga, status, keunggulan, foto }) => ({
			kode,
			slug,
			nama,
			rank,
			harga,
			status,
			keunggulan,
			sampul: foto[0]
		}))
	};
};
