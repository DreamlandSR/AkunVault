import { error, fail, redirect } from '@sveltejs/kit';
import * as v from 'valibot';
import { MAKS_FOTO } from '#lib/foto/batas.ts';
import { wajibAdmin } from '#lib/server/auth/penjaga.ts';
import {
	bacaAkun,
	definisiGame,
	periksaIsian,
	tarik,
	terbitkan,
	ubahAkun,
	ubahArsip
} from '#lib/server/kelola/akun.ts';
import { catatGalat } from '#lib/server/galat.ts';
import { bacaFormulirAkun } from '#lib/server/kelola/isian-akun.ts';
import {
	daftarFoto,
	hapusAkunLengkap,
	hapusFoto,
	jadikanSampul,
	urutkanFoto
} from '#lib/server/kelola/foto.ts';
import { Id } from '#lib/server/kelola/id.ts';
import { ambilDb, ambilGudang } from '#lib/server/koneksi.ts';
import type { Actions, PageServerLoad } from './$types';

const TIDAK_ADA = 'Akun tidak ditemukan.';

function idSah(id: string): string {
	if (!v.is(Id, id)) error(404, TIDAK_ADA);
	return id;
}

export const load: PageServerLoad = async ({ locals, params }) => {
	wajibAdmin(locals);
	const db = ambilDb();
	const id = idSah(params.id);
	const [akun, foto] = await Promise.all([bacaAkun(db, id), daftarFoto(db, id)]);
	if (!akun) error(404, TIDAK_ADA);
	return { akun, foto, game: await definisiGame(db, akun.gameId) };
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
		const id = idSah(params.id);
		try {
			await hapusAkunLengkap(ambilGudang(), id);
		} catch (e) {
			catatGalat(e);
			return fail(503, {
				bagian: 'hapus' as const,
				sukses: false,
				pesan: 'Akun belum terhapus karena penyimpanan foto terganggu. Coba lagi sebentar lagi.'
			});
		}
		redirect(303, '/admin');
	},
	urutkanFoto: async ({ request, locals, params }) => {
		wajibAdmin(locals);
		const ids = v.safeParse(
			v.pipe(v.array(Id), v.maxLength(MAKS_FOTO)),
			(await request.formData()).getAll('foto')
		);
		if (!ids.success) error(400, 'Urutan foto tidak sah.');
		await urutkanFoto(ambilDb(), idSah(params.id), ids.output);
		return { bagian: 'foto' as const, sukses: true, pesan: 'Urutan foto disimpan.' };
	},
	sampul: async ({ request, locals, params }) => {
		wajibAdmin(locals);
		const fotoId = v.safeParse(Id, (await request.formData()).get('foto'));
		if (!fotoId.success) error(400, 'Foto tidak dikenal.');
		await jadikanSampul(ambilDb(), idSah(params.id), fotoId.output);
		return { bagian: 'foto' as const, sukses: true, pesan: 'Foto sampul diganti.' };
	},
	hapusFoto: async ({ request, locals, params }) => {
		wajibAdmin(locals);
		const id = idSah(params.id);
		const fotoId = v.safeParse(Id, (await request.formData()).get('foto'));
		if (!fotoId.success) error(400, 'Foto tidak dikenal.');
		try {
			const ditarik = await hapusFoto(ambilGudang(), id, fotoId.output);
			return {
				bagian: 'foto' as const,
				sukses: true,
				pesan: ditarik
					? 'Foto dihapus. Akun kembali menjadi draf karena tidak punya foto yang sudah diperiksa.'
					: 'Foto dihapus.'
			};
		} catch (e) {
			catatGalat(e);
			return fail(503, {
				bagian: 'foto' as const,
				sukses: false,
				pesan: 'Foto belum terhapus. Tunggu sebentar, lalu coba lagi.'
			});
		}
	}
};
