import { building } from '$app/env';
import { defineEnvVars } from '@sveltejs/kit/env';

/** Saat build nilainya belum tersedia; saat berjalan semuanya wajib ada dan sah. */
const wajib =
	(sah: (nilai: string) => boolean, syarat: string) =>
	(nilai: string | undefined): string => {
		if (building) return nilai ?? '';
		// Nilainya sengaja tidak ikut di pesan galat.
		if (!nilai || !sah(nilai)) throw new Error(syarat);
		return nilai;
	};
const rahasia = wajib((n) => n.length >= 32, 'wajib diisi, minimal 32 karakter');

export const variables = defineEnvVars({
	DATABASE_URL: {
		description: 'Koneksi Neon',
		schema: wajib((n) => /^postgres(ql)?:\/\//.test(n), 'wajib berupa alamat postgresql://')
	},
	RAHASIA_PASSWORD: {
		description: 'Kunci HMAC password admin. Bila hilang, password harus dibuat ulang.',
		schema: rahasia
	},
	RAHASIA_IP: {
		description: 'Kunci HMAC untuk menyamarkan alamat IP pada pembatas login',
		schema: rahasia
	}
});
