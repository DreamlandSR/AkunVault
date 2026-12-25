import { error } from '@sveltejs/kit';
import type { AdminMasuk } from './sesi.ts';

const HALAMAN_LOGIN = '/admin/login';

/** Memakai id route, bukan teks URL, sehingga tidak bisa diakali dengan pengodean alamat. */
export function bagianAdmin(routeId: string | null): 'bukan' | 'login' | 'terkunci' {
	const jalur = (routeId ?? '').replace(/\/\([^)]+\)/g, '');
	if (jalur === HALAMAN_LOGIN) return 'login';
	return jalur === '/admin' || jalur.startsWith('/admin/') ? 'terkunci' : 'bukan';
}

/** Pemeriksaan kedua di setiap aksi dan endpoint admin. */
export function wajibAdmin(locals: App.Locals): AdminMasuk {
	if (!locals.admin) error(401, 'Sesi berakhir. Masuk lagi untuk melanjutkan.');
	return locals.admin;
}
