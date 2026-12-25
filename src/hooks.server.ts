import { redirect } from '@sveltejs/kit';
import type { Handle, HandleServerError } from '@sveltejs/kit/hooks';
import { bagianAdmin } from '#lib/server/auth/penjaga.ts';
import { bacaSesi, COOKIE_SESI } from '#lib/server/auth/sesi.ts';
import { ambilDb, sebarkanAman } from '#lib/server/koneksi.ts';

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.admin = null;
	const bagian = bagianAdmin(event.route.id);

	if (bagian !== 'bukan') {
		const token = event.cookies.get(COOKIE_SESI);
		if (token) event.locals.admin = await bacaSesi(ambilDb(), token);

		if (bagian === 'terkunci' && !event.locals.admin) {
			if (event.request.method === 'GET' && !event.route.id?.startsWith('/admin/api'))
				redirect(303, '/admin/login');
			return new Response('Sesi berakhir. Masuk lagi untuk melanjutkan.', { status: 401 });
		}
		if (bagian === 'login' && event.locals.admin) redirect(303, '/admin');
	}

	const respons = await resolve(event);
	// Satu tempat untuk semua aksi admin, supaya tidak ada perubahan yang lupa disebarkan.
	if (bagian === 'terkunci' && event.request.method !== 'GET') await sebarkanAman();
	respons.headers.set('x-content-type-options', 'nosniff');
	respons.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
	respons.headers.set('x-frame-options', 'DENY');
	respons.headers.set('permissions-policy', 'camera=(), microphone=(), geolocation=()');
	respons.headers.set('strict-transport-security', 'max-age=31536000; includeSubDomains');
	if (bagian !== 'bukan') {
		respons.headers.set('cache-control', 'no-store');
		respons.headers.set('x-robots-tag', 'noindex');
	}
	return respons;
};

/** Galat database memuat isi parameter kueri, jadi yang dicatat hanya sebabnya. */
export const handleError: HandleServerError = (galat) => {
	if (galat.kind !== 'unknown') return;
	const { error, event } = galat;
	const sebab = error instanceof Error ? (error.cause ?? error) : error;
	console.error(
		`Galat di ${event.request.method} ${event.route.id}:`,
		sebab instanceof Error ? (sebab.stack ?? sebab.message) : sebab
	);
	return { message: 'Server sedang terganggu. Tunggu sebentar, lalu coba lagi.' };
};
