import { resolve } from '$app/paths';
import type { RequestHandler } from './$types';

/**
 * /admin sengaja tidak disebut: halamannya memakai header noindex, dan mesin pencari hanya bisa
 * membaca header itu bila boleh membukanya. Menyebutnya di sini juga memberi tahu letaknya.
 */
export const GET: RequestHandler = ({ url }) =>
	new Response(
		`User-agent: *\nDisallow:\n\nSitemap: ${new URL(resolve('/sitemap.xml'), url).href}\n`,
		{
			headers: {
				'content-type': 'text/plain; charset=utf-8',
				'cache-control': 'public, max-age=3600'
			}
		}
	);
