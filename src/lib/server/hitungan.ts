import type { JenisHitungan } from '../hitungan.ts';

type D1 = Pick<D1Database, 'prepare'>;

const format = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', dateStyle: 'short' });
/** "2026-12-24" menurut waktu Indonesia Barat. */
export const tanggalWib = (t: Date) => format.format(t);

export async function tambahHitungan(
	d1: D1,
	kode: string,
	jenis: JenisHitungan,
	kini: Date
): Promise<void> {
	await d1
		.prepare(
			`INSERT INTO hitungan_harian (tanggal, kode_akun, kunjungan, klik_wa) VALUES (?1, ?2, ?3, ?4)
			 ON CONFLICT (tanggal, kode_akun) DO UPDATE SET
				kunjungan = kunjungan + excluded.kunjungan, klik_wa = klik_wa + excluded.klik_wa`
		)
		.bind(tanggalWib(kini), kode, jenis === 'kunjungan' ? 1 : 0, jenis === 'klik_wa' ? 1 : 0)
		.run();
}

export type HitunganAkun = { kode: string; kunjungan: number; klik: number };

/** Jumlah per akun selama sejumlah hari terakhir, termasuk hari ini. */
export async function bacaHitungan(d1: D1, hari: number, kini: Date): Promise<HitunganAkun[]> {
	const { results } = await d1
		.prepare(
			`SELECT kode_akun AS kode, sum(kunjungan) AS kunjungan, sum(klik_wa) AS klik
			 FROM hitungan_harian WHERE tanggal > ?1
			 GROUP BY kode_akun ORDER BY kunjungan DESC, klik DESC, kode LIMIT 200`
		)
		.bind(tanggalWib(new Date(kini.getTime() - hari * 86_400_000)))
		.all<HitunganAkun>();
	return results;
}
