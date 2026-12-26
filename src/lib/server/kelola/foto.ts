import { and, asc, eq, isNotNull, notExists, sql } from 'drizzle-orm';
import * as v from 'valibot';
import { MAKS_BYTE_ASLI, MAKS_FOTO, MAKS_SISI_ASLI } from '../../foto/batas.ts';
import { periksaJpeg } from '../../foto/jpeg.ts';
import {
	type AreaBlur,
	kunciVersi,
	MAKS_AREA,
	MAKS_BYTE_PUBLIK,
	UKURAN_OG,
	UKURAN_PUBLIK,
	type UkuranPublik,
	ukuranVersi
} from '../../foto/tutup.ts';
import { periksaWebp } from '../../foto/webp.ts';
import type { Berkas } from '../berkas.ts';
import { atomik } from '../db/atomik.ts';
import { akun, foto } from '../db/skema.ts';
import type { DbUmum } from '../db/tipe.ts';
import { berpolaEmail, hapusAkun } from './akun.ts';

export type Gudang = {
	db: DbUmum;
	berkas: Berkas;
	kv: {
		put(kunci: string, isi: Uint8Array<ArrayBuffer>): Promise<void>;
		delete(kunci: string): Promise<void>;
	};
};

/** Semua kunci KV milik satu versi publik. */
export const kunciFotoPublik = (kunci: string) => [
	...UKURAN_PUBLIK.map((ukuran) => kunciVersi(kunci, ukuran)),
	kunciVersi(kunci, 'og')
];

/** Daftar untuk halaman admin, tanpa kunci foto aslinya. */
export function daftarFoto(db: DbUmum, akunId: string) {
	return db
		.select({
			id: foto.id,
			lebar: foto.lebar,
			tinggi: foto.tinggi,
			diperiksaPada: foto.diperiksaPada,
			sampul: foto.sampul,
			kunciPublik: foto.kunciPublik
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

// ---------- Versi publik ----------

export function bacaFoto(db: DbUmum, akunId: string, id: string) {
	return db
		.select({
			id: foto.id,
			lebar: foto.lebar,
			tinggi: foto.tinggi,
			areaBlur: foto.areaBlur,
			teksAlt: foto.teksAlt,
			diperiksaPada: foto.diperiksaPada
		})
		.from(foto)
		.where(and(eq(foto.id, id), eq(foto.akunId, akunId)))
		.then((baris) => baris[0] ?? null);
}

const Pecahan = v.pipe(v.number(), v.minValue(0), v.maxValue(1));
const Area: v.GenericSchema<unknown, AreaBlur[]> = v.pipe(
	v.array(
		v.pipe(
			v.object({
				x: Pecahan,
				y: Pecahan,
				lebar: Pecahan,
				tinggi: Pecahan,
				jenis: v.picklist(['solid', 'mosaik'])
			}),
			// Kelonggaran kecil untuk pembulatan bilangan pecahan.
			v.check((a) => a.x + a.lebar <= 1.000001 && a.y + a.tinggi <= 1.000001)
		)
	),
	v.maxLength(MAKS_AREA)
);
const TeksAlt = v.pipe(
	v.string(),
	v.trim(),
	v.maxLength(160, 'Keterangan foto maksimal 160 karakter.'),
	v.check((t) => !berpolaEmail(t), 'Hapus alamat email dari keterangan foto.')
);

export type IsianPublik = {
	area: unknown;
	teksAlt: string;
	versi: Record<UkuranPublik | 'og', Uint8Array<ArrayBuffer>>;
};
type HasilPublik = { sukses: true } | { galat: string; kode: 400 | 404 | 409 | 413 };

/**
 * Menyimpan versi publik yang sudah ditutup dan menandai foto sudah diperiksa. Kuncinya selalu
 * baru, dan versi lama dihapus sebelum barisnya diganti: bila penghapusan gagal, kuncinya masih
 * tercatat sehingga bisa diulang, dan versi yang bocor tidak tertinggal tanpa jejak.
 */
export async function simpanPublik(
	{ db, kv }: Pick<Gudang, 'db' | 'kv'>,
	akunId: string,
	id: string,
	isi: IsianPublik
): Promise<HasilPublik> {
	const area = v.safeParse(Area, isi.area);
	if (!area.success) return { galat: 'Area penutup tidak sah. Muat ulang halaman.', kode: 400 };
	const teksAlt = v.safeParse(TeksAlt, isi.teksAlt);
	if (!teksAlt.success) return { galat: teksAlt.issues[0].message, kode: 400 };

	const milik = and(eq(foto.id, id), eq(foto.akunId, akunId));
	const [f] = await db
		.select({ lebar: foto.lebar, tinggi: foto.tinggi, kunciPublik: foto.kunciPublik })
		.from(foto)
		.where(milik);
	if (!f) return { galat: 'Foto ini sudah tidak ada.', kode: 404 };

	for (const ukuran of [...UKURAN_PUBLIK, 'og'] as const) {
		const b = isi.versi[ukuran];
		if (b.length > MAKS_BYTE_PUBLIK[ukuran])
			return { galat: 'Versi untuk pembeli terlalu besar.', kode: 413 };
		const nyata = ukuran === 'og' ? periksaJpeg(b) : periksaWebp(b);
		if ('galat' in nyata) return { galat: nyata.galat, kode: 400 };
		const harus = ukuran === 'og' ? UKURAN_OG : ukuranVersi(f, ukuran);
		if (nyata.lebar !== harus.lebar || nyata.tinggi !== harus.tinggi)
			return { galat: 'Ukuran versi untuk pembeli tidak cocok dengan fotonya.', kode: 400 };
	}

	const kunci = [...crypto.getRandomValues(new Uint8Array(16))]
		.map((n) => n.toString(16).padStart(2, '0'))
		.join('');
	const buang = (k: string) => Promise.all(kunciFotoPublik(k).map((x) => kv.delete(x)));
	try {
		await Promise.all(
			([...UKURAN_PUBLIK, 'og'] as const).map((u) => kv.put(kunciVersi(kunci, u), isi.versi[u]))
		);
		if (f.kunciPublik) await buang(f.kunciPublik);
		const [baris] = await db
			.update(foto)
			.set({
				kunciPublik: kunci,
				ukuranPublikByte: Object.values(isi.versi).reduce((n, b) => n + b.length, 0),
				areaBlur: area.output,
				teksAlt: teksAlt.output,
				diperiksaPada: sql`now()`
			})
			// Bila tab lain sudah menggantinya, kunci dari tab itu tidak boleh hilang dari catatan.
			.where(and(milik, sql`${foto.kunciPublik} is not distinct from ${f.kunciPublik}`))
			.returning({ id: foto.id });
		if (baris) return { sukses: true };
	} catch (e) {
		await buangBilaTakDipakai();
		throw e;
	}
	await buang(kunci);
	return { galat: 'Foto ini baru saja diubah di tab lain. Muat ulang halaman.', kode: 409 };

	/** Jawaban database bisa hilang walau barisnya tersimpan, jadi dipastikan dulu. */
	async function buangBilaTakDipakai() {
		try {
			if (!(await db.$count(foto, eq(foto.kunciPublik, kunci)))) await buang(kunci);
		} catch {
			// Galat pertama yang dilaporkan. Sisanya hanya versi yang sudah ditutup.
		}
	}
}

// ---------- Urutan dan sampul ----------

/** Foto yang tidak disebut, misalnya baru diunggah dari tab lain, tetap di belakang. */
export async function urutkanFoto(db: DbUmum, akunId: string, ids: string[]): Promise<void> {
	const daftar = `{${ids.join(',')}}`;
	await db
		.update(foto)
		.set({
			urutan: sql`coalesce(array_position(${daftar}::uuid[], ${foto.id}) - 1, ${ids.length}::int + ${foto.urutan})`
		})
		.where(eq(foto.akunId, akunId));
}

export async function jadikanSampul(db: DbUmum, akunId: string, id: string): Promise<void> {
	await atomik(db, (d) => [
		d
			.update(foto)
			.set({ sampul: false })
			.where(and(eq(foto.akunId, akunId), eq(foto.sampul, true))),
		d
			.update(foto)
			.set({ sampul: true })
			.where(and(eq(foto.id, id), eq(foto.akunId, akunId)))
	]);
}
