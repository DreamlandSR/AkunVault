import { error } from '@sveltejs/kit';
import { wajibAdmin } from '#lib/server/auth/penjaga.ts';
import { bacaAkun } from '#lib/server/kelola/akun.ts';
import { bacaFoto, daftarFoto } from '#lib/server/kelola/foto.ts';
import { periksaIdFoto } from '#lib/server/kelola/id.ts';
import { ambilDb } from '#lib/server/koneksi.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
	wajibAdmin(locals);
	const { id, fotoId } = periksaIdFoto(params);
	const db = ambilDb();
	const [akun, foto, daftar] = await Promise.all([
		bacaAkun(db, id),
		bacaFoto(db, id, fotoId),
		daftarFoto(db, id)
	]);
	if (!akun || !foto) error(404, 'Foto tidak ditemukan.');
	const i = daftar.findIndex((f) => f.id === fotoId);
	// Dicari mulai dari foto setelah ini, lalu kembali ke awal.
	const berikutnya = [...daftar.slice(i + 1), ...daftar.slice(0, i)].find((f) => !f.diperiksaPada);
	return {
		akun: { id, kode: akun.kode, nama: akun.nama },
		foto,
		nomor: i + 1,
		jumlah: daftar.length,
		berikutnya: berikutnya?.id ?? null
	};
};
