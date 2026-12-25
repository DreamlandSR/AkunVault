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

const terisi = wajib((n) => n.trim() === n, 'wajib diisi, tanpa spasi di awal atau akhir');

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
	},
	S3_ENDPOINT: {
		description: 'Alamat Neon Object Storage untuk foto asli',
		schema: wajib(
			(n) => /^https:\/\/|^http:\/\/(localhost|127\.0\.0\.1)[:/]/.test(n),
			'wajib berupa alamat https://'
		)
	},
	S3_REGION: { description: 'Region Neon Object Storage', schema: terisi },
	S3_BUCKET: { description: 'Nama bucket privat', schema: terisi },
	S3_ACCESS_KEY_ID: { description: 'Id kunci bucket', schema: terisi },
	S3_SECRET_ACCESS_KEY: { description: 'Kunci rahasia bucket', schema: terisi }
});
