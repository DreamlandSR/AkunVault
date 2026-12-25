type Bagian = { penanda: number; mulai: number; akhir: number };

/** Bagian sebelum data gambar, atau null bila susunannya rusak. */
function kepalaJpeg(b: Uint8Array): { bagian: Bagian[]; gambar: number } | null {
	if (b[0] !== 0xff || b[1] !== 0xd8) return null;
	const bagian: Bagian[] = [];
	for (let i = 2; i + 4 <= b.length;) {
		if (b[i] !== 0xff) return null;
		const penanda = b[i + 1];
		const akhir = i + 2 + ((b[i + 2] << 8) | b[i + 3]);
		if (akhir < i + 4 || akhir > b.length) return null;
		bagian.push({ penanda, mulai: i, akhir });
		// SOS: setelah ini data gambar sampai akhir berkas.
		if (penanda === 0xda) return { bagian, gambar: i };
		i = akhir;
	}
	return null;
}
/** APP1 sampai APP15 (EXIF, XMP, profil warna) dan komentar. */
const tambahan = (p: number) => (p >= 0xe1 && p <= 0xef) || p === 0xfe;

/** Sebagian browser menambahkan metadata sendiri saat membuat JPEG. */
export function bersihkanJpeg(b: Uint8Array<ArrayBuffer>): Uint8Array<ArrayBuffer> {
	const k = kepalaJpeg(b);
	if (!k) return b;
	const potong = [
		b.subarray(0, 2),
		...k.bagian
			.filter((x) => !tambahan(x.penanda) && x.mulai < k.gambar)
			.map((x) => b.subarray(x.mulai, x.akhir)),
		b.subarray(k.gambar)
	];
	const hasil = new Uint8Array(potong.reduce((n, p) => n + p.length, 0));
	let i = 0;
	for (const p of potong) {
		hasil.set(p, i);
		i += p.length;
	}
	return hasil;
}

export function periksaJpeg(b: Uint8Array): { lebar: number; tinggi: number } | { galat: string } {
	const k = kepalaJpeg(b);
	if (!k || b[b.length - 2] !== 0xff || b[b.length - 1] !== 0xd9)
		return { galat: 'Gambar pratinjau bukan JPEG yang utuh.' };
	if (k.bagian.some((x) => tambahan(x.penanda)))
		return { galat: 'Gambar pratinjau masih memuat metadata.' };
	const sof = k.bagian.find((x) => x.penanda === 0xc0 || x.penanda === 0xc2);
	if (!sof || sof.akhir - sof.mulai < 9) return { galat: 'Gambar pratinjau bukan JPEG yang utuh.' };
	const i = sof.mulai;
	return { tinggi: (b[i + 5] << 8) | b[i + 6], lebar: (b[i + 7] << 8) | b[i + 8] };
}
