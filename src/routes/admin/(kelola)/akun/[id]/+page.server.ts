import { error, fail, redirect } from '@sveltejs/kit';
import * as v from 'valibot';
import { wajibAdmin } from '#lib/server/auth/penjaga.ts';
import {
	bacaAkun,
	definisiGame,
	hapusAkun,
	periksaIsian,
	tarik,
	terbitkan,
	ubahAkun,
	ubahArsip
} from '#lib/server/kelola/akun.ts';
import { bacaFormulirAkun } from '#lib/server/kelola/isian-akun.ts';
import { ambilDb } from '#lib/server/koneksi.ts';
import type { Actions, PageServerLoad } from './$types';

const TIDAK_ADA = 'Akun tidak ditemukan.';

function idSah(id: string): string {
	if (!v.is(v.pipe(v.string(), v.uuid()), id)) error(404, TIDAK_ADA);
	return id;
}

export const load: PageServerLoad = async ({ locals, params }) => {
	wajibAdmin(locals);
	const db = ambilDb();
	const akun = await bacaAkun(db, idSah(params.id));
	if (!akun) error(404, TIDAK_ADA);
	return { akun, game: await definisiGame(db, akun.gameId) };
};

const lapor = (hasil: { kode: string } | { galat: string }, pesan: string) =>
	'galat' in hasil
		? fail(400, { bagian: 'keadaan' as const, sukses: false, pesan: hasil.galat })
		: { bagian: 'keadaan' as const, sukses: true, pesan };

export const actions: Actions = {
	simpan: async ({ request, locals, params }) => {
		wajibAdmin(locals);
		const db = ambilDb();
		const id = idSah(params.id);
		const akun = await bacaAkun(db, id);
		if (!akun) error(404, TIDAK_ADA);
		const [def] = await definisiGame(db, akun.gameId);
		const hasil = periksaIsian(def, bacaFormulirAkun(await request.formData()));
		if ('galat' in hasil) return fail(400, { bagian: 'isi' as const, galat: hasil.galat });
		await ubahAkun(db, id, hasil.isi);
		return { bagian: 'isi' as const, pesan: 'Akun disimpan.' };
	},
	terbitkan: async ({ locals, params }) => {
		wajibAdmin(locals);
		return lapor(await terbitkan(ambilDb(), idSah(params.id)), 'Akun diterbitkan.');
	},
	tarik: async ({ locals, params }) => {
		wajibAdmin(locals);
		return lapor(
			await tarik(ambilDb(), idSah(params.id)),
			'Akun ditarik dan kembali menjadi draf.'
		);
	},
	arsipkan: async ({ locals, params }) => {
		wajibAdmin(locals);
		return lapor(await ubahArsip(ambilDb(), idSah(params.id), true), 'Akun diarsipkan.');
	},
	pulihkan: async ({ locals, params }) => {
		wajibAdmin(locals);
		return lapor(
			await ubahArsip(ambilDb(), idSah(params.id), false),
			'Akun dipulihkan sebagai draf.'
		);
	},
	hapus: async ({ locals, params }) => {
		wajibAdmin(locals);
		await hapusAkun(ambilDb(), idSah(params.id));
		redirect(303, '/admin');
	}
};
