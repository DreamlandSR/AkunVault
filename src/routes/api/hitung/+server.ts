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

/** Hanya menambah hitungan harian. Alamat IP dan pengenal lain tidak dibaca maupun disimpan. */
export const POST: RequestHandler = async ({ request, cookies, url }) => {
	if (request.headers.get('origin') !== url.origin) error(403, 'Permintaan dari situs lain.');
	if (!(Number(request.headers.get('content-length') ?? NaN) <= MAKS_BYTE))
		error(400, 'Permintaan tidak dikenali.');
	const isian = v.safeParse(Isian, await request.json().catch(() => null));
	if (!isian.success) error(400, 'Permintaan tidak dikenali.');
	// Admin yang sedang masuk tidak dihitung sebagai pengunjung.
	const { kode, jenis } = isian.output;
	if (!cookies.get(COOKIE_SESI) && (await bacaAkun(kode)))
		await tambahHitungan(env.D1, kode, jenis, new Date());
	return new Response(null, { status: 204 });
};
