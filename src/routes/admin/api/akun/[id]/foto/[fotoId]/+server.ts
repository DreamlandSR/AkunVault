import { error } from '@sveltejs/kit';
import * as v from 'valibot';
import { MAKS_BYTE_ASLI } from '#lib/foto/batas.ts';
import { wajibAdmin } from '#lib/server/auth/penjaga.ts';
import { kunciFotoAsli, unggahFoto } from '#lib/server/kelola/foto.ts';
import { ambilGudang } from '#lib/server/koneksi.ts';
import type { RequestHandler } from './$types';

const Id = v.pipe(v.string(), v.uuid());
function periksaId(params: { id: string; fotoId: string }) {
	if (!v.is(Id, params.id) || !v.is(Id, params.fotoId)) error(404, 'Foto tidak ditemukan.');
	// Huruf besar dan kecil dianggap sama oleh database, jadi disamakan juga di kunci berkas.
	return { id: params.id.toLowerCase(), fotoId: params.fotoId.toLowerCase() };
}

export const PUT: RequestHandler = async ({ request, locals, params }) => {
	wajibAdmin(locals);
	const { id, fotoId } = periksaId(params);
	if (request.headers.get('content-type') !== 'image/webp') error(415, 'Kirim foto WebP.');
	const panjang = Number(request.headers.get('content-length') ?? NaN);
	if (!Number.isInteger(panjang)) error(411, 'Ukuran foto tidak diketahui.');
	// Ditolak sebelum isinya dibaca ke memori.
	if (panjang > MAKS_BYTE_ASLI) error(413, 'Foto lebih besar dari 2 MB.');

	const hasil = await unggahFoto(
		ambilGudang(),
		id,
		fotoId,
		new Uint8Array(await request.arrayBuffer())
	);
	if ('galat' in hasil) error(hasil.kode, hasil.galat);
	return new Response(null, { status: 204 });
};

/**
 * Foto asli, hanya untuk admin. Browser boleh menyimpannya, tetapi wajib bertanya lagi setiap kali
 * (no-cache), sehingga sesi selalu diperiksa. Isi satu id tidak pernah berubah.
 */
export const GET: RequestHandler = async ({ request, locals, params }) => {
	wajibAdmin(locals);
	const { id, fotoId } = periksaId(params);
	const headers = {
		'cache-control': 'private, no-cache',
		'cross-origin-resource-policy': 'same-origin',
		etag: `"${fotoId}"`
	};
	const { db, berkas } = ambilGudang();
	// Diperiksa sebelum menjawab 304, supaya foto yang sudah dihapus tidak tampil dari simpanan.
	const kunci = await kunciFotoAsli(db, id, fotoId);
	if (!kunci) error(404, 'Foto tidak ditemukan.');
	if (request.headers.get('if-none-match')?.includes(headers.etag))
		return new Response(null, { status: 304, headers });
	const isi = await berkas.baca(kunci);
	if (!isi) error(404, 'Foto tidak ditemukan.');
	return new Response(isi, { headers: { ...headers, 'content-type': 'image/webp' } });
};
