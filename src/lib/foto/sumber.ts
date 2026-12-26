import type { FotoPublik } from '../katalog/tipe.ts';
import { UKURAN_PUBLIK, ukuranVersi, type UkuranPublik } from './tutup.ts';

export const alamatFoto = (kunci: string, ukuran: UkuranPublik | 'og') =>
	`/foto/${kunci}/${ukuran}`;

/** srcset dengan lebar sebenarnya. Versi yang tidak lebih besar dari sebelumnya dilewati. */
export function sumberFoto(foto: FotoPublik): string {
	const sumber = new Map<number, UkuranPublik>();
	for (const u of UKURAN_PUBLIK) {
		const { lebar } = ukuranVersi(foto, u);
		if (!sumber.has(lebar)) sumber.set(lebar, u);
	}
	return [...sumber].map(([lebar, u]) => `${alamatFoto(foto.kunci, u)} ${lebar}w`).join(', ');
}
