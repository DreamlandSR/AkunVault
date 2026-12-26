import { resolve } from '$app/paths';
import { bacaRingkasan } from '#lib/server/katalog/baca.ts';
import type { RequestHandler } from './$types';

/** Semua halaman pembeli. Slug hanya berisi huruf kecil, angka, dan tanda hubung. */
export const GET: RequestHandler = async ({ url }) => {
	const ringkasan = await bacaRingkasan();
	const baris = (jalur: string, diubah?: string) =>
		`<url><loc>${new URL(jalur, url).href}</loc>${diubah ? `<lastmod>${diubah}</lastmod>` : ''}</url>`;
	const isi = [
		baris(resolve('/(publik)')),
		baris(resolve('/(publik)/katalog')),
		baris(resolve('/(publik)/cara-beli')),
		baris(resolve('/(publik)/privasi')),
		...(ringkasan?.akun ?? []).map((a) =>
			baris(resolve('/(publik)/akun/[slug]', { slug: a.slug }), a.diperbaruiPada)
		)
	];
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${isi.join('\n')}\n</urlset>\n`,
		{
			headers: {
				'content-type': 'application/xml; charset=utf-8',
				'cache-control': 'public, max-age=3600'
			}
		}
	);
};
