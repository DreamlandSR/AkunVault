const format = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });

/** 1500000 menjadi "Rp 1.500.000", dengan spasi yang tidak terpotong baris. */
export const rupiah = (nilai: number) => `Rp\u00a0${format.format(nilai)}`;
export const ribuan = (nilai: number) => format.format(nilai);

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
