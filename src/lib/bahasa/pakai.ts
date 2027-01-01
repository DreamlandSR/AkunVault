import { page } from '$app/state';
import { bahasaDari } from './bahasa.ts';
import { KAMUS } from './kamus.ts';

/** Bahasa halaman ini, teksnya, dan parameter untuk resolve(). Panggil di dalam $derived. */
export function pakaiBahasa() {
	const bahasa = bahasaDari(page.url.pathname);
	return {
		bahasa,
		t: KAMUS[bahasa],
		ke: { bahasa: bahasa === 'en' ? bahasa : undefined }
	};
}
