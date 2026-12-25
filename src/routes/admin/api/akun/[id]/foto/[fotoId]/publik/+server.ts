import { error } from '@sveltejs/kit';
import { MAKS_BYTE_PUBLIK } from '#lib/foto/tutup.ts';
import { wajibAdmin } from '#lib/server/auth/penjaga.ts';
import { simpanPublik } from '#lib/server/kelola/foto.ts';
import { periksaIdFoto } from '#lib/server/kelola/id.ts';
import { ambilGudang } from '#lib/server/koneksi.ts';
import type { RequestHandler } from './$types';

/** Keempat versi, ditambah ruang untuk daftar area dan pembatas formulir. */
const MAKS_BYTE = Object.values(MAKS_BYTE_PUBLIK).reduce((a, b) => a + b) + 32 * 1024;

export const POST: RequestHandler = async ({ request, locals, params }) => {
	wajibAdmin(locals);
	const { id, fotoId } = periksaIdFoto(params);
	const panjang = Number(request.headers.get('content-length') ?? NaN);
	if (!Number.isInteger(panjang)) error(411, 'Ukuran kiriman tidak diketahui.');
	if (panjang > MAKS_BYTE) error(413, 'Versi untuk pembeli terlalu besar.');

	const data = await request.formData();
	const berkas = async (nama: string) => {
		const b = data.get(nama);
		if (!(b instanceof File)) error(400, 'Kiriman tidak lengkap. Muat ulang halaman.');
		return new Uint8Array(await b.arrayBuffer());
	};
	const teks = (nama: string) => {
		const t = data.get(nama);
		return typeof t === 'string' ? t : '';
	};
	let area: unknown;
	try {
		area = JSON.parse(teks('area'));
	} catch {
		error(400, 'Area penutup tidak sah. Muat ulang halaman.');
	}
	const hasil = await simpanPublik(ambilGudang(), id, fotoId, {
		area,
		teksAlt: teks('teksAlt'),
		versi: {
			480: await berkas('480'),
			960: await berkas('960'),
			1920: await berkas('1920'),
			og: await berkas('og')
		}
	});
	if ('galat' in hasil) error(hasil.kode, hasil.galat);
	return new Response(null, { status: 204 });
};
