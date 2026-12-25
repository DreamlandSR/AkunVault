import { and, asc, eq, isNotNull, notExists, sql } from 'drizzle-orm';
import { MAKS_BYTE_ASLI, MAKS_FOTO, MAKS_SISI_ASLI } from '../../foto/batas.ts';
import { periksaWebp } from '../../foto/webp.ts';
import type { Berkas } from '../berkas.ts';
import { atomik } from '../db/atomik.ts';
import { akun, foto } from '../db/skema.ts';
import type { DbUmum } from '../db/tipe.ts';
import { hapusAkun } from './akun.ts';

export type Gudang = {
	db: DbUmum;
	berkas: Berkas;
	kv: { delete(kunci: string): Promise<void> };
};

/** Semua kunci KV milik satu versi publik. */
export const kunciFotoPublik = (kunci: string) => [
	...[480, 960, 1920].map((lebar) => `foto:${kunci}:${lebar}`),
	`og:${kunci}`
];

/** Daftar untuk halaman admin, tanpa kunci berkasnya. */
export function daftarFoto(db: DbUmum, akunId: string) {
	return db
		.select({
			id: foto.id,
			lebar: foto.lebar,
			tinggi: foto.tinggi,
			diperiksaPada: foto.diperiksaPada
		})
		.from(foto)
		.where(eq(foto.akunId, akunId))
		.orderBy(asc(foto.urutan), asc(foto.id));
}

type HasilUnggah = { sukses: true } | { galat: string; kode: 400 | 404 | 409 | 413 };

/**
 * Menyimpan foto asli. Id dibuat browser supaya unggahan yang diulang setelah koneksi putus tidak
 * menghasilkan foto kembar.
 */
export async function unggahFoto(
	{ db, berkas }: Pick<Gudang, 'db' | 'berkas'>,
	akunId: string,
	id: string,
	isi: Uint8Array<ArrayBuffer>
): Promise<HasilUnggah> {
	if (isi.length > MAKS_BYTE_ASLI) return { galat: 'Foto lebih besar dari 2 MB.', kode: 413 };
	const ukuran = periksaWebp(isi);
	if ('galat' in ukuran) return { galat: ukuran.galat, kode: 400 };
	if (Math.max(ukuran.lebar, ukuran.tinggi) > MAKS_SISI_ASLI)
		return { galat: `Sisi foto maksimal ${MAKS_SISI_ASLI} piksel.`, kode: 400 };

	const [[pemilik], [ada], jumlah] = await Promise.all([
		db.select({ id: akun.id }).from(akun).where(eq(akun.id, akunId)),
		db.select({ akunId: foto.akunId }).from(foto).where(eq(foto.id, id)),
		db.$count(foto, eq(foto.akunId, akunId))
	]);
	if (!pemilik) return { galat: 'Akun ini sudah tidak ada.', kode: 404 };
	if (ada)
		return ada.akunId === akunId
			? { sukses: true }
			: { galat: 'Foto ini milik akun lain.', kode: 409 };
	if (jumlah >= MAKS_FOTO)
		return { galat: `Satu akun maksimal ${MAKS_FOTO} foto. Hapus salah satu dulu.`, kode: 409 };

	const kunciAsli = `asli/${akunId}/${id}.webp`;
	await berkas.simpan(kunciAsli, isi);
	try {
		await db
			.insert(foto)
			.values({
				id,
				akunId,
				kunciAsli,
				urutan: sql`(select coalesce(max(${foto.urutan}), -1) + 1 from ${foto} where ${foto.akunId} = ${akunId})`,
				...ukuran,
				ukuranByte: isi.length
			})
			.onConflictDoNothing({ target: foto.id });
	} catch (e) {
		// Bisa jadi barisnya tersimpan tetapi jawabannya hilang, jadi berkas hanya dibuang bila
		// barisnya terbukti tidak ada.
		const [baris] = await db.select({ id: foto.id }).from(foto).where(eq(foto.id, id));
		if (baris) return { sukses: true };
		await berkas.hapus(kunciAsli);
		throw e;
	}
	return { sukses: true };
}

/** null bila fotonya tidak ada atau milik akun lain. */
export async function kunciFotoAsli(
	db: DbUmum,
	akunId: string,
	id: string
): Promise<string | null> {
	const [f] = await db
		.select({ kunciAsli: foto.kunciAsli })
		.from(foto)
		.where(and(eq(foto.id, id), eq(foto.akunId, akunId)));
	return f?.kunciAsli ?? null;
}

/** Versi publik dihapus lebih dulu karena itulah yang bisa dilihat orang lain. */
async function hapusBerkas(
	{ berkas, kv }: Gudang,
	daftar: { kunciAsli: string; kunciPublik: string | null }[]
) {
	const publik = daftar.flatMap((f) => (f.kunciPublik ? kunciFotoPublik(f.kunciPublik) : []));
	await Promise.all(publik.map((k) => kv.delete(k)));
	await Promise.all(daftar.map((f) => berkas.hapus(f.kunciAsli)));
}
const kolomKunci = { kunciAsli: foto.kunciAsli, kunciPublik: foto.kunciPublik };

/**
 * Berkas dihapus sebelum barisnya. Bila penyimpanan gagal, barisnya masih ada sehingga admin bisa
 * mengulang, dan tidak ada berkas tertinggal tanpa pemilik. Akun yang tidak lagi punya foto
 * diperiksa ikut ditarik; nilai kembalinya true bila itu terjadi.
 */
export async function hapusFoto(g: Gudang, akunId: string, id: string): Promise<boolean> {
	const { db } = g;
	const milik = and(eq(foto.id, id), eq(foto.akunId, akunId));
	const terbit = async () =>
		(await db.select({ terbit: akun.terbit }).from(akun).where(eq(akun.id, akunId)))[0]?.terbit;
	const [daftar, semula] = await Promise.all([
		db.select(kolomKunci).from(foto).where(milik),
		terbit()
	]);
	await hapusBerkas(g, daftar);
	await atomik(db, (d) => [
		d.delete(foto).where(milik),
		d
			.update(akun)
			.set({ terbit: false })
			.where(
				and(
					eq(akun.id, akunId),
					eq(akun.terbit, true),
					notExists(
						d
							.select({ id: foto.id })
							.from(foto)
							.where(and(eq(foto.akunId, akunId), isNotNull(foto.diperiksaPada)))
					)
				)
			)
	]);
	return semula === true && (await terbit()) === false;
}

/** Menghapus akun beserta semua berkas fotonya. */
export async function hapusAkunLengkap(g: Gudang, akunId: string): Promise<void> {
	await hapusBerkas(g, await g.db.select(kolomKunci).from(foto).where(eq(foto.akunId, akunId)));
	await hapusAkun(g.db, akunId);
}
