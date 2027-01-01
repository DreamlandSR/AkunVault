import type { Bahasa } from '../bahasa/bahasa.ts';
import type { TokoPublik } from './tipe.ts';

export type TulisanToko = { teks: string; bahasa: Bahasa };

/** Tulisan penjual dalam bahasa yang diminta. Tanpa versi Inggris, teks Indonesianya yang dipakai. */
export function tulisanToko(
	toko: TokoPublik | null,
	nama: 'caraLangsung' | 'caraRekber' | 'garansi' | 'privasi',
	bahasa: Bahasa
): TulisanToko {
	const inggris = bahasa === 'en' ? toko?.[`${nama}En`] : '';
	return inggris ? { teks: inggris, bahasa: 'en' } : { teks: toko?.[nama] ?? '', bahasa: 'id' };
}
