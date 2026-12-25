const teks = new TextEncoder();
const hex = (b: ArrayBuffer) =>
	[...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');

export async function hmac(rahasia: string, pesan: string): Promise<string> {
	const kunci = await crypto.subtle.importKey(
		'raw',
		teks.encode(rahasia),
		{ name: 'HMAC', hash: 'SHA-256' },
		false,
		['sign']
	);
	return hex(await crypto.subtle.sign('HMAC', kunci, teks.encode(pesan)));
}

export async function sha256(pesan: string): Promise<string> {
	return hex(await crypto.subtle.digest('SHA-256', teks.encode(pesan)));
}

/** Token acak 256 bit dalam bentuk hex. */
export function tokenAcak(): string {
	return hex(crypto.getRandomValues(new Uint8Array(32)).buffer);
}
