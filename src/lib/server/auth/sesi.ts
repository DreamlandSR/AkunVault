import { and, eq, gt, lte } from 'drizzle-orm';
import type { DbUmum } from '../db/tipe.ts';
import { admin, sesi } from '../db/skema.ts';
import { sha256, tokenAcak } from './kripto.ts';

export const COOKIE_SESI = '__Host-sesi';
export const UMUR_SESI_DETIK = 12 * 60 * 60;

export type AdminMasuk = { id: string; namaPengguna: string };

/** Mengembalikan token untuk cookie. Database hanya menyimpan hash-nya. */
export async function buatSesi(db: DbUmum, adminId: string, sekarang = new Date()) {
	const token = tokenAcak();
	await db.delete(sesi).where(lte(sesi.kedaluwarsaPada, sekarang));
	await db.insert(sesi).values({
		hashToken: await sha256(token),
		adminId,
		kedaluwarsaPada: new Date(sekarang.getTime() + UMUR_SESI_DETIK * 1000)
	});
	return token;
}

export async function bacaSesi(
	db: DbUmum,
	token: string | undefined,
	sekarang = new Date()
): Promise<AdminMasuk | null> {
	if (!token || !/^[0-9a-f]{64}$/.test(token)) return null;
	const [hasil] = await db
		.select({ id: admin.id, namaPengguna: admin.namaPengguna })
		.from(sesi)
		.innerJoin(admin, eq(admin.id, sesi.adminId))
		.where(and(eq(sesi.hashToken, await sha256(token)), gt(sesi.kedaluwarsaPada, sekarang)));
	return hasil ?? null;
}

export async function hapusSesi(db: DbUmum, token: string | undefined): Promise<void> {
	if (token) await db.delete(sesi).where(eq(sesi.hashToken, await sha256(token)));
}
