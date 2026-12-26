import { env } from 'cloudflare:workers';
import {
	DATABASE_URL,
	S3_ACCESS_KEY_ID,
	S3_BUCKET,
	S3_ENDPOINT,
	S3_REGION,
	S3_SECRET_ACCESS_KEY
} from '$app/env/private';
import { buatBerkas } from './berkas.ts';
import { buatDb } from './db/index.ts';
import { catatGalat } from './galat.ts';
import { adaYangTertinggal, sebarkan } from './katalog/sebar.ts';
import type { Gudang } from './kelola/foto.ts';
import { bacaKapasitas, type Kapasitas } from './kelola/kapasitas.ts';

/** Dibuat per permintaan; driver HTTP tidak menyimpan koneksi. */
export const ambilDb = () => buatDb(DATABASE_URL);

/** Semua tempat penyimpanan yang disentuh saat mengelola foto. */
export const ambilGudang = (): Gudang => ({
	db: ambilDb(),
	kv: env.KV,
	berkas: buatBerkas({
		endpoint: S3_ENDPOINT,
		region: S3_REGION,
		bucket: S3_BUCKET,
		idKunci: S3_ACCESS_KEY_ID,
		kunciRahasia: S3_SECRET_ACCESS_KEY
	})
});

const catat = (e: unknown) => {
	catatGalat(e, 'Snapshot gagal disebarkan');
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

/** Kegagalan membaca kapasitas tidak boleh menghalangi admin bekerja. */
export async function kapasitasMenipis(): Promise<Kapasitas[]> {
	try {
		return (await bacaKapasitas(ambilDb())).filter((k) => k.menipis);
	} catch (e) {
		catatGalat(e, 'Kapasitas gagal dibaca');
		return [];
	}
}
