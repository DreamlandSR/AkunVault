import { wajibAdmin } from '#lib/server/auth/penjaga.ts';
import { kapasitasMenipis, snapshotTertinggal } from '#lib/server/koneksi.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	const { namaPengguna } = wajibAdmin(locals);
	const [tertinggal, menipis] = await Promise.all([snapshotTertinggal(), kapasitasMenipis()]);
	return { namaPengguna, tertinggal, menipis };
};
