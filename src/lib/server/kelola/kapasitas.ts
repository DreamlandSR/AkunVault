import { isNotNull, sql } from 'drizzle-orm';
import { MAKS_BYTE_PUBLIK } from '../../foto/tutup.ts';
import { foto } from '../db/skema.ts';
import type { DbUmum } from '../db/tipe.ts';

export const AMBANG_PERINGATAN = 0.8;
const GB = 1_000_000_000;
/** Foto yang diperiksa sebelum ukurannya dicatat dihitung sebesar batas tertingginya. */
const PUBLIK_TERBESAR = Object.values(MAKS_BYTE_PUBLIK).reduce((a, b) => a + b);

export type Kapasitas = {
	nama: string;
	terpakai: number;
	batas: number;
	menipis: boolean;
	saran: string;
};

/** Pemakaian paket gratis yang bisa penuh. Batasnya dicatat di ARSITEKTUR bagian 9. */
export async function bacaKapasitas(db: DbUmum): Promise<Kapasitas[]> {
	const [p] = await db
		.select({
			publik:
				sql`coalesce(sum(coalesce(${foto.ukuranPublikByte}, ${PUBLIK_TERBESAR}::int)) filter (where ${isNotNull(foto.kunciPublik)}), 0)`.mapWith(
					Number
				),
			asli: sql`coalesce(sum(${foto.ukuranByte}), 0)`.mapWith(Number),
			data: sql`pg_database_size(current_database())`.mapWith(Number)
		})
		.from(foto);
	const hapus = 'Hapus akun terjual yang sudah lama beserta fotonya.';
	return [
		{ nama: 'Foto untuk pembeli', terpakai: p.publik, batas: GB, saran: hapus },
		{ nama: 'Foto asli', terpakai: p.asli, batas: 5 * GB, saran: hapus },
		{
			nama: 'Database',
			terpakai: p.data,
			batas: GB,
			saran: 'Hapus cabang Neon yang tidak dipakai, lalu akun lama.'
		}
	].map((k) => ({ ...k, menipis: k.terpakai >= k.batas * AMBANG_PERINGATAN }));
}
