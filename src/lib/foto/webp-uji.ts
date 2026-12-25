/** Menyusun WebP untuk test. Isi gambarnya kosong; hanya susunannya yang sah. */
export function bagianWebp(bagian: [nama: string, isi: number[]][]): Uint8Array<ArrayBuffer> {
	const ascii = (t: string) => [...t].map((h) => h.charCodeAt(0));
	const u32 = (n: number) => [n & 255, (n >> 8) & 255, (n >> 16) & 255, (n >>> 24) & 255];
	const isi = bagian.flatMap(([nama, data]) => [
		...ascii(nama),
		...u32(data.length),
		...data,
		...(data.length % 2 ? [0] : [])
	]);
	return new Uint8Array([...ascii('RIFF'), ...u32(isi.length + 4), ...ascii('WEBP'), ...isi]);
}

export const buatWebp = (lebar: number, tinggi: number, lain: [string, number[]][] = []) =>
	bagianWebp([
		['VP8 ', [0, 0, 0, 0x9d, 0x01, 0x2a, lebar & 255, lebar >> 8, tinggi & 255, tinggi >> 8]],
		...lain
	]);

/** JPEG tanpa isi gambar; `tambahan` menyisipkan satu bagian metadata. */
export function buatJpeg(lebar: number, tinggi: number, tambahan?: number) {
	const sof = [
		0xff,
		0xc0,
		0,
		11,
		8,
		tinggi >> 8,
		tinggi & 255,
		lebar >> 8,
		lebar & 255,
		1,
		1,
		17,
		0
	];
	return new Uint8Array([
		...[0xff, 0xd8, 0xff, 0xe0, 0, 4, 1, 2],
		...(tambahan ? [0xff, tambahan, 0, 5, 7, 7, 7] : []),
		...sof,
		...[0xff, 0xda, 0, 3, 0, 9, 9, 0xff, 0xd9]
	]);
}
