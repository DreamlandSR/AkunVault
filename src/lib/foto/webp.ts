/** Hanya bagian gambar. EXIF, XMP, profil warna, animasi, dan bagian tak dikenal ditolak. */
const BAGIAN_BOLEH = ['VP8X', 'ALPH', 'VP8 ', 'VP8L'];

type HasilWebp = { lebar: number; tinggi: number } | { galat: string };

/** Memeriksa susunan WebP dan membaca ukurannya langsung dari data gambar. */
export function periksaWebp(b: Uint8Array): HasilWebp {
	const rusak = { galat: 'Berkas ini bukan foto WebP yang utuh.' };
	if (b.length < 20) return rusak;
	const data = new DataView(b.buffer, b.byteOffset, b.byteLength);
	const nama = (i: number) => String.fromCharCode(...b.subarray(i, i + 4));
	if (nama(0) !== 'RIFF' || nama(8) !== 'WEBP' || data.getUint32(4, true) + 8 !== b.length)
		return rusak;

	let gambar: { lebar: number; tinggi: number } | null = null;
	let kanvas: { lebar: number; tinggi: number } | null = null;
	for (let i = 12; i < b.length;) {
		if (i + 8 > b.length) return rusak;
		const bagian = nama(i);
		const panjang = data.getUint32(i + 4, true);
		const isi = i + 8;
		if (isi + panjang > b.length) return rusak;
		if (!BAGIAN_BOLEH.includes(bagian))
			return { galat: 'Foto masih memuat metadata atau data tambahan, jadi ditolak.' };

		if (bagian === 'VP8X') {
			if (panjang < 10 || kanvas) return rusak;
			const tiga = (p: number) => 1 + (b[p] | (b[p + 1] << 8) | (b[p + 2] << 16));
			kanvas = { lebar: tiga(isi + 4), tinggi: tiga(isi + 7) };
		} else if (bagian === 'VP8 ' || bagian === 'VP8L') {
			if (panjang < 10 || gambar) return rusak;
			if (bagian === 'VP8 ') {
				if (b[isi + 3] !== 0x9d || b[isi + 4] !== 0x01 || b[isi + 5] !== 0x2a) return rusak;
				gambar = {
					lebar: data.getUint16(isi + 6, true) & 0x3fff,
					tinggi: data.getUint16(isi + 8, true) & 0x3fff
				};
			} else {
				if (b[isi] !== 0x2f) return rusak;
				const bit = data.getUint32(isi + 1, true);
				gambar = { lebar: (bit & 0x3fff) + 1, tinggi: ((bit >>> 14) & 0x3fff) + 1 };
			}
		}
		// Setiap bagian digenapkan menjadi kelipatan dua byte.
		i = isi + panjang + (panjang % 2);
	}
	if (!gambar || !gambar.lebar || !gambar.tinggi) return rusak;
	if (kanvas && (kanvas.lebar !== gambar.lebar || kanvas.tinggi !== gambar.tinggi)) return rusak;
	return gambar;
}
