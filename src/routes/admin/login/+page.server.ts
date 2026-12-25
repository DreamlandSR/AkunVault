import { env } from 'cloudflare:workers';
import { RAHASIA_IP, RAHASIA_PASSWORD } from '$app/env/private';
import { fail, redirect } from '@sveltejs/kit';
import * as v from 'valibot';
import { cocokkanPassword } from '#lib/server/auth/password.ts';
import { catatPercobaan, hapusPercobaan, pengenalIp } from '#lib/server/auth/pembatas.ts';
import { buatSesi, COOKIE_SESI, UMUR_SESI_DETIK } from '#lib/server/auth/sesi.ts';
import { ambilDb } from '#lib/server/koneksi.ts';
import type { Actions } from './$types';

const Masukan = v.object({
	nama: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(64)),
	password: v.pipe(v.string(), v.minLength(1), v.maxLength(256))
});

export const actions: Actions = {
	default: async ({ request, cookies, getClientAddress }) => {
		const isian = v.safeParse(Masukan, Object.fromEntries(await request.formData()));
		if (!isian.success) return fail(400, { pesan: 'Isi nama pengguna dan password.' });

		const kini = Math.floor(Date.now() / 1000);
		const pengenal = await pengenalIp(RAHASIA_IP, getClientAddress());
		const tunggu = await catatPercobaan(env.D1, pengenal, kini);
		if (tunggu > 0) {
			return fail(429, {
				pesan: `Terlalu banyak percobaan. Coba lagi dalam ${Math.ceil(tunggu / 60)} menit.`
			});
		}

		const db = ambilDb();
		const adminId = await cocokkanPassword(
			db,
			RAHASIA_PASSWORD,
			isian.output.nama,
			isian.output.password
		);
		if (!adminId) {
			return fail(400, { pesan: 'Nama pengguna atau password salah. Periksa lalu coba lagi.' });
		}

		await hapusPercobaan(env.D1, pengenal, kini);
		cookies.set(COOKIE_SESI, await buatSesi(db, adminId), {
			path: '/',
			httpOnly: true,
			secure: true,
			sameSite: 'lax',
			maxAge: UMUR_SESI_DETIK
		});
		redirect(303, '/admin');
	}
};
