/**
 * Staging tidak boleh muncul di mesin pencari. Dikenali dari nama Worker di alamatnya, termasuk
 * alamat pratinjau per versi seperti "abc123-akunvault-staging.contoh.workers.dev".
 */
export const adalahStaging = (host: string) => /-staging$/.test(host.split('.')[0]);

export const DOMAIN = 'akunvault.shop';

/**
 * Pembeli dan mesin pencari hanya memakai satu alamat: https tanpa www. Nilainya null bila
 * alamatnya sudah benar, atau bukan domain toko (localhost dan staging).
 */
export function alamatUtama(url: URL): string | null {
	const milikToko = url.hostname === DOMAIN || url.hostname === `www.${DOMAIN}`;
	if (!milikToko || (url.hostname === DOMAIN && url.protocol === 'https:')) return null;
	return `https://${DOMAIN}${url.pathname}${url.search}`;
}
