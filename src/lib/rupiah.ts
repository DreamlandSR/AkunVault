import type { Bahasa } from './bahasa/bahasa.ts';

const format = {
	id: new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }),
	en: new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
};

/** 1500000 menjadi "Rp 1.500.000" (Inggris: "Rp 1,500,000"), dengan spasi yang tidak terpotong baris. */
export const rupiah = (nilai: number, bahasa: Bahasa = 'id') =>
	`Rp\u00a0${format[bahasa].format(nilai)}`;
export const ribuan = (nilai: number, bahasa: Bahasa = 'id') => format[bahasa].format(nilai);

/** Angka di snapshot sudah ditulis cara Indonesia. "1.142" dalam bahasa Inggris berarti satu koma. */
export const tulisAngka = (teks: string, bahasa: Bahasa) =>
	bahasa === 'en' && /^\d{1,3}(\.\d{3})+$/.test(teks) ? teks.replaceAll('.', ',') : teks;

/**
 * Membaca "1500000", "1.500.000", atau "Rp 1.500.000". Null bila meragukan, misalnya "1,5jt"
 * atau "1.50", supaya harga tidak salah nol.
 */
export function bacaAngka(isian: string): number | null {
	const teks = isian.trim().replace(/^rp\.?\s*/i, '');
	if (!/^(\d+|\d{1,3}(\.\d{3})+)$/.test(teks)) return null;
	const nilai = Number(teks.replaceAll('.', ''));
	return Number.isSafeInteger(nilai) ? nilai : null;
}

/** 1.250.000 menjadi "1,3 MB"; satuan desimal seperti yang dipakai Cloudflare dan Neon. */
export function tulisUkuran(byte: number): string {
	const [nilai, satuan] = byte >= 1e9 ? [byte / 1e9, 'GB'] : [byte / 1e6, 'MB'];
	return `${nilai.toLocaleString('id-ID', { maximumFractionDigits: 1 })}\u00a0${satuan}`;
}
