import { env } from 'cloudflare:workers';
import { fail } from '@sveltejs/kit';
import { inArray } from 'drizzle-orm';
import { wajibAdmin } from '#lib/server/auth/penjaga.ts';
import { akun } from '#lib/server/db/skema.ts';
import { bacaHitungan } from '#lib/server/hitungan.ts';
import { lupakanSebaran } from '#lib/server/katalog/sebar.ts';
import { bacaKapasitas } from '#lib/server/kelola/kapasitas.ts';
import { ambilDb, sebarkanAman } from '#lib/server/koneksi.ts';
import type { Actions, PageServerLoad } from './$types';

const HARI = 30;

export const load: PageServerLoad = async ({ locals }) => {
	wajibAdmin(locals);
	const db = ambilDb();
	const [hitungan, kapasitas] = await Promise.all([
		bacaHitungan(env.D1, HARI, new Date()),
		bacaKapasitas(db)
	]);
	const daftar = hitungan.length
		? await db
				.select({ id: akun.id, kode: akun.kode, nama: akun.nama })
				.from(akun)
				.where(
					inArray(
						akun.kode,
						hitungan.map((h) => h.kode)
					)
				)
		: [];
	const milik = new Map(daftar.map((a) => [a.kode, a]));
	return {
		hari: HARI,
		kapasitas,
		// Akun yang sudah dihapus tetap terhitung, tetapi namanya tidak ada lagi.
		hitungan: hitungan.map((h) => ({
			...h,
			id: milik.get(h.kode)?.id ?? null,
			nama: milik.get(h.kode)?.nama ?? 'Sudah dihapus'
		}))
	};
};

export const actions: Actions = {
	kirimUlang: async ({ locals }) => {
		wajibAdmin(locals);
		await lupakanSebaran(env.D1);
		return (await sebarkanAman())
			? { sukses: true, pesan: 'Semua data sudah dikirim ulang ke pembeli.' }
			: fail(503, { sukses: false, pesan: 'Gagal dikirim. Tunggu sebentar, lalu coba lagi.' });
	}
};
