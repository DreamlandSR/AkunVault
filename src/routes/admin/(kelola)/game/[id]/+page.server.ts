import { error, fail, redirect } from '@sveltejs/kit';
import * as v from 'valibot';
import { wajibAdmin } from '#lib/server/auth/penjaga.ts';
import {
	bacaGame,
	type BarisDaftar,
	hapusGame,
	IsianGame,
	JENIS_DAFTAR,
	simpanDaftar,
	ubahGame
} from '#lib/server/kelola/game.ts';
import { ambilDb } from '#lib/server/koneksi.ts';
import type { Actions, PageServerLoad } from './$types';

function idSah(id: string): string {
	if (!v.is(v.pipe(v.string(), v.uuid()), id)) error(404, 'Game tidak ditemukan.');
	return id;
}

export const load: PageServerLoad = async ({ locals, params }) => {
	wajibAdmin(locals);
	const game = await bacaGame(ambilDb(), idSah(params.id));
	if (!game) error(404, 'Game tidak ditemukan.');
	return { game };
};

// Awalan tidak dikirim bila sudah terkunci.
const IsianUbah = v.object({
	nama: IsianGame.entries.nama,
	awalanKode: v.optional(IsianGame.entries.awalanKode),
	aktif: v.optional(
		v.pipe(
			v.string(),
			v.transform((a) => a === 'ya')
		),
		''
	)
});

type Bagian = 'info' | 'hapus' | (typeof JENIS_DAFTAR)[number];
const lapor = (bagian: Bagian, pesan: string | null) =>
	pesan
		? fail(400, { bagian, pesan, sukses: false })
		: { bagian, pesan: 'Tersimpan.', sukses: true };

export const actions: Actions = {
	info: async ({ request, locals, params }) => {
		wajibAdmin(locals);
		const isian = v.safeParse(IsianUbah, Object.fromEntries(await request.formData()));
		if (!isian.success) return lapor('info', isian.issues[0].message);
		return lapor('info', await ubahGame(ambilDb(), idSah(params.id), isian.output));
	},

	daftar: async ({ request, locals, params }) => {
		wajibAdmin(locals);
		const data = await request.formData();
		const jenis = v.safeParse(v.picklist(JENIS_DAFTAR), data.get('jenis'));
		if (!jenis.success) error(400, 'Daftar tidak dikenal.');
		const [id, nama, tipe] = ['id', 'nama', 'tipe'].map((n) => data.getAll(n).map(String));
		const baris = nama.map(
			(n, i) =>
				({
					id: id[i] ?? '',
					nama: n,
					...(jenis.output === 'atribut' && { tipe: tipe[i] })
				}) as BarisDaftar
		);
		return lapor(
			jenis.output,
			await simpanDaftar(ambilDb(), idSah(params.id), jenis.output, baris)
		);
	},

	hapus: async ({ locals, params }) => {
		wajibAdmin(locals);
		const galat = await hapusGame(ambilDb(), idSah(params.id));
		if (galat) return lapor('hapus', galat);
		redirect(303, '/admin/game');
	}
};
