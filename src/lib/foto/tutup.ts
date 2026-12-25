import { ukuranMuat } from './batas.ts';

/** Area yang ditutup, dalam pecahan 0 sampai 1 dari lebar dan tinggi foto. */
export type AreaBlur = {
	x: number;
	y: number;
	lebar: number;
	tinggi: number;
	jenis: 'solid' | 'mosaik';
};
export const MAKS_AREA = 50;

/** Sisi terpanjang tiap versi publik. */
export const UKURAN_PUBLIK = [480, 960, 1920] as const;
export type UkuranPublik = (typeof UKURAN_PUBLIK)[number];
export const MAKS_BYTE_PUBLIK: Record<UkuranPublik | 'og', number> = {
	480: 40 * 1024,
	960: 110 * 1024,
	1920: 250 * 1024,
	og: 100 * 1024
};
export const UKURAN_OG = { lebar: 1200, tinggi: 630 };

/** Kunci KV satu versi publik. */
export const kunciVersi = (kunci: string, ukuran: UkuranPublik | 'og') =>
	ukuran === 'og' ? `og:${kunci}` : `foto:${kunci}:${ukuran}`;

const WARNA_SOLID = '#14201b';

/** Dibulatkan ke luar, supaya tepi area tidak pernah menyisakan piksel asli. */
export function kotakPiksel(a: Omit<AreaBlur, 'jenis'>, lebar: number, tinggi: number) {
	const x = Math.max(0, Math.floor(a.x * lebar));
	const y = Math.max(0, Math.floor(a.y * tinggi));
	return {
		x,
		y,
		lebar: Math.min(lebar, Math.ceil((a.x + a.lebar) * lebar)) - x,
		tinggi: Math.min(tinggi, Math.ceil((a.y + a.tinggi) * tinggi)) - y
	};
}

/** Kotak mosaik sengaja besar: satu baris teks yang ditutup pas hanya menjadi dua baris kotak. */
export const sisiMosaik = (k: { lebar: number; tinggi: number }, lebarFoto: number) =>
	Math.max(1, Math.ceil(Math.max(lebarFoto / 80, Math.min(k.lebar, k.tinggi) / 2)));

/**
 * Menimpa piksel area secara permanen. Dipakai untuk pratinjau dan versi publik, jadi yang dilihat
 * admin sama dengan yang terbit.
 */
export function tutup(
	c: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
	area: AreaBlur[],
	lebar: number,
	tinggi: number
): void {
	for (const a of area) {
		const k = kotakPiksel(a, lebar, tinggi);
		if (k.lebar < 1 || k.tinggi < 1) continue;
		if (a.jenis === 'solid') {
			c.fillStyle = WARNA_SOLID;
			c.fillRect(k.x, k.y, k.lebar, k.tinggi);
			continue;
		}
		const { data } = c.getImageData(k.x, k.y, k.lebar, k.tinggi);
		const sisi = sisiMosaik(k, lebar);
		for (let y = 0; y < k.tinggi; y += sisi) {
			for (let x = 0; x < k.lebar; x += sisi) {
				const w = Math.min(sisi, k.lebar - x);
				const h = Math.min(sisi, k.tinggi - y);
				const jumlah = [0, 0, 0];
				for (let j = y; j < y + h; j++)
					for (let i = x; i < x + w; i++)
						for (let w3 = 0; w3 < 3; w3++) jumlah[w3] += data[(j * k.lebar + i) * 4 + w3];
				c.fillStyle = `rgb(${jumlah.map((n) => Math.round(n / (w * h))).join(',')})`;
				c.fillRect(k.x + x, k.y + y, w, h);
			}
		}
	}
}

/** Letak foto di gambar pratinjau tautan: utuh di tengah, tidak dipotong. */
export function letakOg(lebar: number, tinggi: number) {
	const skala = Math.min(UKURAN_OG.lebar / lebar, UKURAN_OG.tinggi / tinggi);
	const w = Math.round(lebar * skala);
	const h = Math.round(tinggi * skala);
	return {
		x: Math.round((UKURAN_OG.lebar - w) / 2),
		y: Math.round((UKURAN_OG.tinggi - h) / 2),
		lebar: w,
		tinggi: h
	};
}

export const ukuranVersi = (foto: { lebar: number; tinggi: number }, sisi: UkuranPublik) =>
	ukuranMuat(foto.lebar, foto.tinggi, sisi);
