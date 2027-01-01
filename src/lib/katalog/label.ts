import type { Bahasa } from '../bahasa/bahasa.ts';
import { KAMUS } from '../bahasa/kamus.ts';

/** Untuk admin, yang selalu berbahasa Indonesia. */
export const LABEL_STATUS = KAMUS.id.status;

const tanggal = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeZone: 'Asia/Jakarta' });
const panjang = (lokal: string) =>
	new Intl.DateTimeFormat(lokal, { dateStyle: 'long', timeZone: 'Asia/Jakarta' });
const tanggalPanjang = { id: panjang('id-ID'), en: panjang('en-GB') };
export const tulisTanggal = (t: Date | string) => tanggal.format(new Date(t));
export const tulisTanggalPanjang = (t: Date | string, bahasa: Bahasa = 'id') =>
	tanggalPanjang[bahasa].format(new Date(t));
