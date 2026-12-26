import type { AkunRingkas } from './tipe.ts';

/** Beranda diisi sampai sebanyak ini walau akun unggulannya kurang. */
export const ISI_BERANDA = 5;
/** Batas akun unggulan yang tampil; disebut juga di formulir akun. */
export const MAKS_UNGGULAN = 9;

/**
 * Akun untuk beranda, yang pertama tampil paling besar. Unggulan didahulukan, lalu akun terbaru;
 * di dalam keduanya, yang tersedia sebelum yang dipesan. Akun terjual tidak pernah ikut.
 * `akun` sudah urut dari yang terbaru.
 */
export function pilihBeranda(akun: AkunRingkas[]): AkunRingkas[] {
	const ambil = (unggulan: boolean, status: AkunRingkas['status']) =>
		akun.filter((a) => a.unggulan === unggulan && a.status === status);
	const unggulan = [...ambil(true, 'tersedia'), ...ambil(true, 'dipesan')];
	const lain = [...ambil(false, 'tersedia'), ...ambil(false, 'dipesan')];
	return [
		...unggulan.slice(0, MAKS_UNGGULAN),
		...lain.slice(0, Math.max(0, ISI_BERANDA - unggulan.length))
	];
}
