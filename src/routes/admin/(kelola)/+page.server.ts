import { fail, redirect } from '@sveltejs/kit';
import * as v from 'valibot';
import { LABEL_STATUS } from '#lib/katalog/label.ts';
import { wajibAdmin } from '#lib/server/auth/penjaga.ts';
import { COOKIE_SESI, hapusSesi } from '#lib/server/auth/sesi.ts';
import {
	daftarAkun,
	StatusSah,
	ubahArsip,
	ubahStatus,
	ubahUnggulan
} from '#lib/server/kelola/akun.ts';
import { ambilDb, sebarkanAman } from '#lib/server/koneksi.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	wajibAdmin(locals);
	const arsip = url.searchParams.get('tampil') === 'arsip';
	const cari = (url.searchParams.get('cari') ?? '').trim().slice(0, 80);
	return { arsip, cari, akun: await daftarAkun(ambilDb(), { arsip, cari }) };
};

const Id = v.pipe(v.string(), v.uuid());

/** Aksi satu ketukan dari daftar: periksa sesi dan isian, jalankan, lalu kabarkan hasilnya. */
async function jalankan<S extends v.ObjectEntries>(
	{ request, locals }: { request: Request; locals: App.Locals },
	skema: v.ObjectSchema<S, undefined>,
	kerja: (
		isian: v.InferOutput<v.ObjectSchema<S, undefined>>
	) => Promise<{ kode: string } | { galat: string }>,
	kabar: (isian: v.InferOutput<v.ObjectSchema<S, undefined>>) => string
) {
	wajibAdmin(locals);
	const isian = v.safeParse(skema, Object.fromEntries(await request.formData()));
	if (!isian.success)
		return fail(400, { sukses: false, pesan: 'Permintaan tidak dikenali. Muat ulang halaman.' });
	const hasil = await kerja(isian.output);
	if ('galat' in hasil) return fail(400, { sukses: false, pesan: hasil.galat });
	return { sukses: true, pesan: `${hasil.kode} ${kabar(isian.output)}` };
}

export const actions: Actions = {
	status: (acara) =>
		jalankan(
			acara,
			v.object({ id: Id, status: StatusSah }),
			({ id, status }) => ubahStatus(ambilDb(), id, status),
			({ status }) => `sekarang ${LABEL_STATUS[status]}.`
		),
	unggulan: (acara) =>
		jalankan(
			acara,
			v.object({ id: Id, nilai: v.picklist(['ya', 'tidak']) }),
			({ id, nilai }) => ubahUnggulan(ambilDb(), id, nilai === 'ya'),
			({ nilai }) => (nilai === 'ya' ? 'dijadikan unggulan.' : 'bukan unggulan lagi.')
		),
	arsipkan: (acara) =>
		jalankan(
			acara,
			v.object({ id: Id }),
			({ id }) => ubahArsip(ambilDb(), id, true),
			() => 'diarsipkan.'
		),
	pulihkan: (acara) =>
		jalankan(
			acara,
			v.object({ id: Id }),
			({ id }) => ubahArsip(ambilDb(), id, false),
			() => 'dipulihkan sebagai draf.'
		),
	sebarkan: async ({ locals }) => {
		wajibAdmin(locals);
		return (await sebarkanAman())
			? { sukses: true, pesan: 'Perubahan sudah dikirim ke pembeli.' }
			: fail(503, {
					sukses: false,
					pesan: 'Masih gagal dikirim. Tunggu sebentar, lalu coba lagi.'
				});
	},
	keluar: async ({ cookies, locals }) => {
		wajibAdmin(locals);
		await hapusSesi(ambilDb(), cookies.get(COOKIE_SESI));
		cookies.delete(COOKIE_SESI, { path: '/', secure: true });
		redirect(303, '/admin/login');
	}
};
