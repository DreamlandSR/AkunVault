import type { StatusAkun } from './tipe.ts';

export const LABEL_STATUS: Record<StatusAkun, string> = {
	tersedia: 'Tersedia',
	dipesan: 'Dipesan',
	terjual: 'Terjual'
};

const tanggal = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeZone: 'Asia/Jakarta' });
const tanggalPanjang = new Intl.DateTimeFormat('id-ID', {
	dateStyle: 'long',
	timeZone: 'Asia/Jakarta'
});
export const tulisTanggal = (t: Date | string) => tanggal.format(new Date(t));
export const tulisTanggalPanjang = (t: Date | string) => tanggalPanjang.format(new Date(t));
