import { fail, redirect } from '@sveltejs/kit';
import { wajibAdmin } from '#lib/server/auth/penjaga.ts';
import { definisiGame, periksaIsian, tambahAkun } from '#lib/server/kelola/akun.ts';
import { bacaFormulirAkun } from '#lib/server/kelola/isian-akun.ts';
import { ambilDb } from '#lib/server/koneksi.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	wajibAdmin(locals);
	return { game: await definisiGame(ambilDb()) };
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		wajibAdmin(locals);
		const data = await request.formData();
		const db = ambilDb();
		const def = (await definisiGame(db)).find((g) => g.id === data.get('gameId'));
		if (!def) return fail(400, { galat: { gameId: 'Pilih game yang aktif.' } });
		const hasil = periksaIsian(def, bacaFormulirAkun(data));
		if ('galat' in hasil) return fail(400, { galat: hasil.galat });
		redirect(303, `/admin/akun/${await tambahAkun(db, def.id, hasil.isi)}`);
	}
};
