import { eq, sql } from 'drizzle-orm';
import type { DbUmum } from '../db/tipe.ts';
import { admin, sesi } from '../db/skema.ts';
import { hmac } from './kripto.ts';

export const PANJANG_PASSWORD_MIN = 12;
const BIAYA_BCRYPT = 12;

// Dibandingkan saat nama pengguna tidak ada, supaya lama prosesnya tetap sama.
const HASH_PALSU = '$2a$12$abcdefghijklmnopqrstuuABCDEFGHIJKLMNOPQRSTUVWXYZ01234';

export const rapikanNama = (nama: string) => nama.trim().toLowerCase();

/**
 * Mengembalikan id admin bila cocok. bcrypt dijalankan Postgres karena batas CPU Worker 10 ms;
 * yang dikirim ke sana hanya HMAC-nya, sehingga password asli tidak pernah sampai ke database.
 */
export async function cocokkanPassword(
	db: DbUmum,
	rahasia: string,
	namaPengguna: string,
	password: string
): Promise<string | null> {
	const bahan = await hmac(rahasia, password);
	const nama = rapikanNama(namaPengguna);
	const [hasil] = await db
		.select({
			id: admin.id,
			cocok: sql<
				boolean | null
			>`crypt(${bahan}, coalesce(${admin.hashPassword}, ${HASH_PALSU})) = ${admin.hashPassword}`
		})
		.from(sql`(select 1) as pancing`)
		.leftJoin(admin, eq(admin.namaPengguna, nama));
	return hasil?.cocok === true ? hasil.id : null;
}

/** Membuat admin, atau mengganti nama dan password yang ada. Semua sesi lama ikut berakhir. */
export async function simpanAdmin(
	db: DbUmum,
	rahasia: string,
	namaPengguna: string,
	password: string
): Promise<'dibuat' | 'diganti'> {
	const bahan = await hmac(rahasia, password);
	const isi = {
		namaPengguna: rapikanNama(namaPengguna),
		hashPassword: sql`crypt(${bahan}, gen_salt('bf', ${sql.raw(String(BIAYA_BCRYPT))}))`
	};
	return db.transaction(async (tx) => {
		const [lama] = await tx.select({ id: admin.id }).from(admin).limit(1);
		if (!lama) {
			await tx.insert(admin).values(isi);
			return 'dibuat';
		}
		await tx.update(admin).set(isi).where(eq(admin.id, lama.id));
		await tx.delete(sesi);
		return 'diganti';
	});
}
