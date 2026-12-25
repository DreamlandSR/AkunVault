import { describe, expect, it } from 'vitest';
import { jenisFoto, ukuranMuat } from './batas.ts';
import { bagianWebp, buatWebp } from './webp-uji.ts';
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
