import { env } from 'cloudflare:workers';
import { DATABASE_URL } from '$app/env/private';
import { buatDb } from './db/index.ts';
import { adaYangTertinggal, sebarkan } from './katalog/sebar.ts';

/** Dibuat per permintaan; driver HTTP tidak menyimpan koneksi. */
export const ambilDb = () => buatDb(DATABASE_URL);

const catat = (e: unknown) => {
	// Galat database memuat isi parameter kueri, jadi hanya sebabnya yang dicatat.
	const sebab = e instanceof Error ? (e.cause ?? e) : e;
	console.error('Snapshot gagal disebarkan:', sebab instanceof Error ? sebab.message : sebab);
};

/**
 * Menyebarkan perubahan ke pembeli. Kegagalan tidak membatalkan aksi admin yang sudah tersimpan;
 * hasilnya false dan peringatan muncul lewat snapshotTertinggal.
 */
export async function sebarkanAman(): Promise<boolean> {
	try {
		await sebarkan({ db: ambilDb(), d1: env.D1, kv: env.KV });
		return true;
	} catch (e) {
		catat(e);
		return false;
	}
}

export async function snapshotTertinggal(): Promise<boolean> {
	try {
		return await adaYangTertinggal({ db: ambilDb(), d1: env.D1 });
	} catch (e) {
		catat(e);
		return true;
	}
}
