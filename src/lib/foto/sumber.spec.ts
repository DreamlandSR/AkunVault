import { expect, it } from 'vitest';
import { sumberFoto } from './sumber.ts';

const foto = (lebar: number, tinggi: number) => ({ kunci: 'k', alt: '', lebar, tinggi });

it('menulis lebar sebenarnya untuk foto mendatar dan tegak', () => {
	expect(sumberFoto(foto(2560, 1440))).toBe(
		'/foto/k/480 480w, /foto/k/960 960w, /foto/k/1920 1920w'
	);
	expect(sumberFoto(foto(1080, 1920))).toBe(
		'/foto/k/480 270w, /foto/k/960 540w, /foto/k/1920 1080w'
	);
});

it('tidak menyebut lebar yang sama dua kali untuk foto kecil', () => {
	expect(sumberFoto(foto(800, 450))).toBe('/foto/k/480 480w, /foto/k/960 800w');
});
