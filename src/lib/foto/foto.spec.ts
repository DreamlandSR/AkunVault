import { describe, expect, it } from 'vitest';
import { jenisFoto, ukuranMuat } from './batas.ts';
import { bersihkanJpeg, periksaJpeg } from './jpeg.ts';
import { kotakPiksel, letakOg, sisiMosaik } from './tutup.ts';
import { bagianWebp, buatJpeg, buatWebp } from './webp-uji.ts';
import { periksaWebp } from './webp.ts';

describe('periksaWebp', () => {
	it('membaca ukuran dari data gambar', () => {
		expect(periksaWebp(buatWebp(1920, 1080))).toEqual({ lebar: 1920, tinggi: 1080 });
	});

	it('membaca WebP tanpa susut (VP8L)', () => {
		const bit = (800 - 1) | ((600 - 1) << 14);
		const isi = [0x2f, bit & 255, (bit >> 8) & 255, (bit >> 16) & 255, (bit >>> 24) & 255];
		const b = bagianWebp([['VP8L', [...isi, 0, 0, 0, 0, 0]]]);
		expect(periksaWebp(b)).toEqual({ lebar: 800, tinggi: 600 });
	});

	it.each(['EXIF', 'XMP ', 'ICCP', 'ANIM', 'ANMF', 'ABCD'])('menolak bagian %s', (nama) => {
		const b = buatWebp(10, 10, [[nama, [1, 2, 3, 4]]]);
		expect(periksaWebp(b)).toEqual({ galat: expect.stringContaining('metadata') as string });
	});

	it('menolak berkas rusak, terpotong, bertumpuk, atau bukan WebP', () => {
		const b = buatWebp(10, 10);
		const tambahan = new Uint8Array(b.length + 4);
		tambahan.set(b);
		const kanvasBohong = bagianWebp([
			['VP8X', [0, 0, 0, 0, 9, 0, 0, 9, 0, 0]],
			['VP8 ', [0, 0, 0, 0x9d, 1, 0x2a, 99, 0, 99, 0]]
		]);
		const teks = new TextEncoder().encode('<script>alert(1)</script> bukan gambar');
		const buruk = [new Uint8Array(), b.slice(0, -2), tambahan, kanvasBohong, teks];
		for (const x of buruk) expect(periksaWebp(x)).toHaveProperty('galat');
		expect(periksaWebp(buatWebp(0, 10))).toHaveProperty('galat');
	});
});

it('jenisFoto mengenali isi, bukan nama', () => {
	expect(jenisFoto(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe('jpeg');
	expect(jenisFoto(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10]))).toBe('png');
	expect(jenisFoto(buatWebp(1, 1))).toBe('webp');
	expect(jenisFoto(new TextEncoder().encode('GIF89a..........'))).toBeNull();
	expect(jenisFoto(new Uint8Array())).toBeNull();
});

it('ukuranMuat menjaga rasio dan tidak memperbesar', () => {
	expect(ukuranMuat(5120, 2880, 2560)).toEqual({ lebar: 2560, tinggi: 1440 });
	expect(ukuranMuat(1080, 2400, 1200)).toEqual({ lebar: 540, tinggi: 1200 });
	expect(ukuranMuat(800, 600, 2560)).toEqual({ lebar: 800, tinggi: 600 });
	expect(ukuranMuat(10000, 1, 100)).toEqual({ lebar: 100, tinggi: 1 });
});

describe('JPEG', () => {
	it.each([0xe1, 0xe2, 0xed, 0xfe])('membuang bagian %i tanpa merusak sisanya', (penanda) => {
		const kotor = buatJpeg(1200, 630, penanda);
		expect(periksaJpeg(kotor)).toHaveProperty('galat');
		const bersih = bersihkanJpeg(kotor);
		expect(bersih).toEqual(buatJpeg(1200, 630));
		expect(periksaJpeg(bersih)).toEqual({ lebar: 1200, tinggi: 630 });
	});

	it('menolak berkas rusak', () => {
		const b = buatJpeg(10, 10);
		for (const x of [new Uint8Array(), b.slice(0, 12), b.slice(0, -1), buatWebp(1, 1)])
			expect(periksaJpeg(x)).toHaveProperty('galat');
	});
});

describe('area penutup', () => {
	it('dibulatkan ke luar dan tidak keluar dari foto', () => {
		expect(kotakPiksel({ x: 0.105, y: 0.105, lebar: 0.1, tinggi: 0.1 }, 100, 100)).toEqual({
			x: 10,
			y: 10,
			lebar: 11,
			tinggi: 11
		});
		expect(kotakPiksel({ x: 0.5, y: 0.5, lebar: 0.5000001, tinggi: 0.5 }, 101, 99)).toEqual({
			x: 50,
			y: 49,
			lebar: 51,
			tinggi: 50
		});
	});

	it('mosaik memakai kotak besar walau areanya kecil', () => {
		expect(sisiMosaik({ lebar: 300, tinggi: 40 }, 1000)).toBe(20);
		expect(sisiMosaik({ lebar: 10, tinggi: 4 }, 2400)).toBe(30);
	});

	it('gambar pratinjau tautan memuat foto utuh', () => {
		expect(letakOg(1920, 1080)).toEqual({ x: 40, y: 0, lebar: 1120, tinggi: 630 });
		expect(letakOg(1080, 2400)).toEqual({ x: 458, y: 0, lebar: 284, tinggi: 630 });
	});
});
