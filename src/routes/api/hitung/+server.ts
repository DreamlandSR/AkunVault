import { env } from 'cloudflare:workers';
import { error } from '@sveltejs/kit';
import * as v from 'valibot';
import { COOKIE_SESI } from '#lib/server/auth/sesi.ts';
import { tambahHitungan } from '#lib/server/hitungan.ts';
import { bacaAkun } from '#lib/server/katalog/baca.ts';
import type { RequestHandler } from './$types';

const Isian = v.object({
	kode: v.pipe(v.string(), v.regex(/^[A-Z]{2,6}-\d{4,9}$/)),
	jenis: v.picklist(['kunjungan', 'klik_wa'])
});
const MAKS_BYTE = 200;
/** Sama untuk semua keadaan; pembeli tidak perlu tahu kunjungannya dihitung atau tidak. */
const DITERIMA = () => new Response(null, { status: 204 });

/**
 * Hanya menambah hitungan harian. Alamat IP dipakai Cloudflare sesaat untuk membatasi kiriman
 * beruntun, dan tidak disimpan di data toko.
 */
export const POST: RequestHandler = async ({ request, cookies, url, getClientAddress }) => {
	if (request.headers.get('origin') !== url.origin) error(403, 'Permintaan dari situs lain.');
	if (!(Number(request.headers.get('content-length') ?? NaN) <= MAKS_BYTE))
		error(400, 'Permintaan tidak dikenali.');
	const isian = v.safeParse(Isian, await request.json().catch(() => null));
	if (!isian.success) error(400, 'Permintaan tidak dikenali.');
	// Admin yang sedang masuk tidak dihitung sebagai pengunjung.
	const { kode, jenis } = isian.output;
	if (cookies.get(COOKIE_SESI)) return DITERIMA();
	// Tanpa batas ini, satu orang bisa menghabiskan jatah harian D1 yang juga dipakai login admin.
	const { success } = await env.BATAS_HITUNG.limit({ key: getClientAddress() });
	if (success && (await bacaAkun(kode))) await tambahHitungan(env.D1, kode, jenis, new Date());
	return DITERIMA();
};
