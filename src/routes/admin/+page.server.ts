import { redirect } from '@sveltejs/kit';
import { wajibAdmin } from '#lib/server/auth/penjaga.ts';
import { COOKIE_SESI, hapusSesi } from '#lib/server/auth/sesi.ts';
import { ambilDb } from '#lib/server/koneksi.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals }) => ({
	namaPengguna: wajibAdmin(locals).namaPengguna
});

export const actions: Actions = {
	keluar: async ({ cookies, locals }) => {
		wajibAdmin(locals);
		await hapusSesi(ambilDb(), cookies.get(COOKIE_SESI));
		cookies.delete(COOKIE_SESI, { path: '/', secure: true });
		redirect(303, '/admin/login');
	}
};
