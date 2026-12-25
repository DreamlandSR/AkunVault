import { hmac } from './kripto.ts';

export const BATAS_PER_IP = 5;
export const BATAS_TOTAL = 30;
export const JEDA_DETIK = 15 * 60;
const KUNCI_TOTAL = 'total';

/** Bagian D1 yang dipakai di sini, supaya bisa diuji dengan SQLite biasa. */
export type D1Kecil = Pick<D1Database, 'prepare' | 'batch'>;

/** Satu pelanggan IPv6 biasanya menguasai satu blok /64, jadi blok itu dihitung sebagai satu. */
export function kelompokIp(ip: string): string {
	if (!ip.includes(':') || ip.includes('.')) return ip;
	const [kiri, kanan = ''] = ip.toLowerCase().split('::');
	const awal = kiri ? kiri.split(':') : [];
	const akhir = kanan ? kanan.split(':') : [];
	const nol = Array<string>(Math.max(0, 8 - awal.length - akhir.length)).fill('0');
	return [...awal, ...nol, ...akhir]
		.slice(0, 4)
		.map((x) => x.replace(/^0+(?=.)/, ''))
		.join(':');
}

export const pengenalIp = (rahasia: string, ip: string) => hmac(rahasia, kelompokIp(ip));

async function tambah(d1: D1Kecil, kunci: string, batas: number, geser: boolean, kini: number) {
	// Satu perintah atomik: percobaan yang datang bersamaan tidak bisa lolos dari hitungan.
	const hasil = await d1
		.prepare(
			`INSERT INTO percobaan_login (pengenal, jumlah, kedaluwarsa_pada) VALUES (?1, 1, ?2 + ?3)
			 ON CONFLICT (pengenal) DO UPDATE SET
				jumlah = CASE WHEN kedaluwarsa_pada <= ?2 THEN 1 ELSE jumlah + 1 END,
				kedaluwarsa_pada = CASE
					WHEN kedaluwarsa_pada <= ?2 OR (?5 = 1 AND jumlah < ?4) THEN ?2 + ?3
					ELSE kedaluwarsa_pada END
			 RETURNING jumlah, kedaluwarsa_pada`
		)
		.bind(kunci, kini, JEDA_DETIK, batas, geser ? 1 : 0)
		.first<{ jumlah: number; kedaluwarsa_pada: number }>();
	if (!hasil) throw new Error('Pembatas login tidak memberi hasil');
	return hasil.jumlah > batas ? hasil.kedaluwarsa_pada - kini : 0;
}

/**
 * Dicatat sebelum password diperiksa. Mengembalikan sisa detik menunggu, atau 0 bila boleh.
 * IP yang sudah diblokir tidak menambah hitungan total, supaya satu IP tidak mengunci semua orang.
 */
export async function catatPercobaan(d1: D1Kecil, pengenal: string, kini: number) {
	const tungguIp = await tambah(d1, pengenal, BATAS_PER_IP, true, kini);
	if (tungguIp > 0) return tungguIp;
	return tambah(d1, KUNCI_TOTAL, BATAS_TOTAL, false, kini);
}

/** Login berhasil: hitungan IP dihapus dan percobaannya dikeluarkan dari total. */
export async function hapusPercobaan(d1: D1Kecil, pengenal: string, kini: number) {
	await d1.batch([
		d1
			.prepare('DELETE FROM percobaan_login WHERE pengenal = ?1 OR kedaluwarsa_pada <= ?2')
			.bind(pengenal, kini),
		d1.prepare('DELETE FROM percobaan_login WHERE pengenal = ?1 AND jumlah = 1').bind(KUNCI_TOTAL),
		d1
			.prepare('UPDATE percobaan_login SET jumlah = jumlah - 1 WHERE pengenal = ?1')
			.bind(KUNCI_TOTAL)
	]);
}
