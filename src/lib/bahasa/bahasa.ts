export const DAFTAR_BAHASA = ['id', 'en'] as const;
/** Bahasa halaman pembeli. Bawaannya Indonesia; Inggris memakai awalan alamat "/en". */
export type Bahasa = (typeof DAFTAR_BAHASA)[number];

const AWALAN_EN = /^\/en(?=[/?#]|$)/;

export const bahasaDari = (jalur: string): Bahasa => (AWALAN_EN.test(jalur) ? 'en' : 'id');

/** Alamat halaman yang sama dalam bahasa lain, termasuk saringan di belakangnya. */
export function alihBahasa(jalur: string, tujuan: Bahasa): string {
	const polos = jalur.replace(AWALAN_EN, '');
	if (tujuan === 'en') return `/en${polos.replace(/^\/(?=[?#]|$)/, '')}`;
	return polos.startsWith('/') ? polos : `/${polos}`;
}
