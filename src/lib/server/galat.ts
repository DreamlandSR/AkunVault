/** Galat database memuat isi parameter kueri, jadi yang dicatat hanya sebabnya. */
export function catatGalat(e: unknown, tempat = 'Galat'): void {
	const sebab = e instanceof Error ? (e.cause ?? e) : e;
	console.error(`${tempat}:`, sebab instanceof Error ? (sebab.stack ?? sebab.message) : sebab);
}
