import { resolve } from '$app/paths';

export type JenisHitungan = 'kunjungan' | 'klik_wa';

/**
 * Menambah hitungan harian satu akun. Hanya kode akun dan jenisnya yang dikirim; tidak ada
 * pengenal pengunjung. sendBeacon tetap terkirim walau halaman langsung ditinggalkan.
 */
export function catatHitungan(kode: string, jenis: JenisHitungan): void {
	navigator.sendBeacon(
		resolve('/api/hitung'),
		new Blob([JSON.stringify({ kode, jenis })], { type: 'application/json' })
	);
}
