import { env } from 'cloudflare:workers';
import { error } from '@sveltejs/kit';
import { kunciVersi, UKURAN_PUBLIK } from '#lib/foto/tutup.ts';
import type { RequestHandler } from './$types';

/** Foto untuk pembeli: hanya versi yang sudah ditutup, dibaca dari KV. */
export const GET: RequestHandler = async ({ params }) => {
	const ukuran =
		params.ukuran === 'og' ? 'og' : UKURAN_PUBLIK.find((u) => String(u) === params.ukuran);
	if (!ukuran || !/^[0-9a-f]{32}$/.test(params.kunci)) error(404, 'Foto tidak ditemukan.');
	const isi = await env.KV.get(kunciVersi(params.kunci, ukuran), 'stream');
	if (!isi) error(404, 'Foto tidak ditemukan.');
	return new Response(isi, {
		headers: {
			'content-type': ukuran === 'og' ? 'image/jpeg' : 'image/webp',
			// Aman disimpan lama karena kuncinya selalu berganti saat fotonya berubah.
			'cache-control': 'public, max-age=31536000, immutable'
		}
	});
};
