import { wajibAdmin } from '#lib/server/auth/penjaga.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ locals }) => ({
	namaPengguna: wajibAdmin(locals).namaPengguna
});
