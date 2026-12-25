export const MAKS_FOTO = 20;
/** Berkas yang dipilih admin. */
export const MAKS_BYTE_PILIHAN = 10 * 1024 * 1024;
/** Foto asli yang disimpan, setelah dikecilkan di browser. */
export const MAKS_BYTE_ASLI = 2 * 1024 * 1024;
export const MAKS_SISI_ASLI = 2560;

const huruf = (b: Uint8Array, mulai: number, teks: string) =>
	[...teks].every((h, i) => b[mulai + i] === h.charCodeAt(0));

/** Mengenali jenis foto dari isinya, bukan dari nama atau ekstensinya. */
export function jenisFoto(b: Uint8Array): 'jpeg' | 'png' | 'webp' | null {
	if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpeg';
	if (b[0] === 0x89 && huruf(b, 1, 'PNG\r\n\x1a\n')) return 'png';
	if (huruf(b, 0, 'RIFF') && huruf(b, 8, 'WEBP')) return 'webp';
	return null;
}

/** Mengecilkan ukuran tanpa mengubah rasio; foto yang sudah kecil dibiarkan. */
export function ukuranMuat(lebar: number, tinggi: number, maks: number) {
	const skala = Math.min(1, maks / Math.max(lebar, tinggi));
	return {
		lebar: Math.max(1, Math.round(lebar * skala)),
		tinggi: Math.max(1, Math.round(tinggi * skala))
	};
}
