import { error, redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import { kodeDariSlug } from '#lib/katalog/alamat.ts';
import { bacaAkun } from '#lib/server/katalog/baca.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const kode = kodeDariSlug(params.slug);
	const akun = kode && (await bacaAkun(kode));
	if (!akun) error(404, 'Akun tidak ditemukan.');
	// Nama akun berubah atau tautannya terpotong. Sementara (307), karena nama bisa dikembalikan.
	if (akun.slug !== params.slug)
		redirect(
			307,
			resolve('/(publik)/[[bahasa=bahasa]]/akun/[slug]', { ...params, slug: akun.slug })
		);
	return { akun };
};
