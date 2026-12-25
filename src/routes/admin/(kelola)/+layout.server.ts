import { wajibAdmin } from '#lib/server/auth/penjaga.ts';
import { snapshotTertinggal } from '#lib/server/koneksi.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => ({
	namaPengguna: wajibAdmin(locals).namaPengguna,
	tertinggal: await snapshotTertinggal()
});
