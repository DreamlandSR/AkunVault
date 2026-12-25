import { fail, redirect } from '@sveltejs/kit';
import * as v from 'valibot';
import { wajibAdmin } from '#lib/server/auth/penjaga.ts';
import { daftarGame, geserGame, IsianGame, tambahGame } from '#lib/server/kelola/game.ts';
import { ambilDb } from '#lib/server/koneksi.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	wajibAdmin(locals);
	return { game: await daftarGame(ambilDb()) };
};

const Geseran = v.object({
	id: v.pipe(v.string(), v.uuid()),
	arah: v.picklist(['naik', 'turun'])
});

export const actions: Actions = {
	tambah: async ({ request, locals }) => {
		wajibAdmin(locals);
		const mentah = Object.fromEntries(await request.formData());
		const isian = v.safeParse(IsianGame, mentah);
		const gagal = (pesan: string) =>
			fail(400, {
				pesan,
				nama: typeof mentah.nama === 'string' ? mentah.nama : '',
				awalanKode: typeof mentah.awalanKode === 'string' ? mentah.awalanKode : ''
			});
		if (!isian.success) return gagal(isian.issues[0].message);
		const hasil = await tambahGame(ambilDb(), isian.output);
		if ('galat' in hasil) return gagal(hasil.galat);
		redirect(303, `/admin/game/${hasil.id}`);
	},

	geser: async ({ request, locals }) => {
		wajibAdmin(locals);
		const isian = v.safeParse(Geseran, Object.fromEntries(await request.formData()));
		if (!isian.success)
			return fail(400, { pesan: 'Urutan tidak bisa diubah. Muat ulang halaman.' });
		await geserGame(ambilDb(), isian.output.id, isian.output.arah);
	}
};
