import { resolve } from '$app/paths';
import { alihBahasa, DAFTAR_BAHASA } from '#lib/bahasa/bahasa.ts';
import { bacaRingkasan } from '#lib/server/katalog/baca.ts';
import type { RequestHandler } from './$types';

/** Semua halaman pembeli. Slug hanya berisi huruf kecil, angka, dan tanda hubung. */
export const GET: RequestHandler = async ({ url }) => {
	const ringkasan = await bacaRingkasan();
	const ke = { bahasa: undefined };
	const baris = (jalur: string, diubah?: string) => {
		const { pathname } = new URL(jalur, url);
		const alamat = DAFTAR_BAHASA.map((b) => [b, new URL(alihBahasa(pathname, b), url).href]);
		const lain = alamat
			.map(([b, a]) => `<xhtml:link rel="alternate" hreflang="${b}" href="${a}"/>`)
			.join('');
		const waktu = diubah ? `<lastmod>${diubah}</lastmod>` : '';
		return alamat.map(([, a]) => `<url><loc>${a}</loc>${waktu}${lain}</url>`).join('\n');
	};
	const isi = [
		baris(resolve('/(publik)/[[bahasa=bahasa]]', ke)),
		baris(resolve('/(publik)/[[bahasa=bahasa]]/katalog', ke)),
		baris(resolve('/(publik)/[[bahasa=bahasa]]/cara-beli', ke)),
		baris(resolve('/(publik)/[[bahasa=bahasa]]/privasi', ke)),
		...(ringkasan?.akun ?? []).map((a) =>
			baris(
				resolve('/(publik)/[[bahasa=bahasa]]/akun/[slug]', { ...ke, slug: a.slug }),
				a.diperbaruiPada
			)
		)
	];
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${isi.join('\n')}\n</urlset>\n`,
		{
			headers: {
				'content-type': 'application/xml; charset=utf-8',
				'cache-control': 'public, max-age=3600'
			}
		}
	);
};
