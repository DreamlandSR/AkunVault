import {
	and,
	asc,
	count,
	desc,
	eq,
	exists,
	ilike,
	isNotNull,
	isNull,
	ne,
	notExists,
	or,
	sql
} from 'drizzle-orm';
import * as v from 'valibot';
import { DAFTAR_STATUS, type StatusAkun } from '../../katalog/tipe.ts';
import { bacaAngka } from '../../rupiah.ts';
import { atomik } from '../db/atomik.ts';
import {
	akun,
	akunAtribut,
	akunJenisLogin,
	foto,
	game,
	gameAtribut,
	gameJenisLogin,
	gameRank
} from '../db/skema.ts';
import type { DbUmum } from '../db/tipe.ts';
import { buatSlug } from './game.ts';

export const MAKS_HARGA = 1_000_000_000;
export const MAKS_ITEM = 100;
const SUDAH_TIDAK_ADA = 'Akun ini sudah tidak ada.';

/** Mengenali alamat email, juga bila ada spasi di sekitar tanda @. */
export const berpolaEmail = (teks: string) =>
	/[^\s@]+\s?@\s?(?:[a-z0-9-]+\.)+[a-z]{2,}/i.test(teks);

// ---------- Definisi game untuk formulir ----------

export type DefinisiGame = {
	id: string;
	nama: string;
	rank: { id: string; nama: string }[];
	atribut: { id: string; label: string; tipe: 'teks' | 'angka' }[];
	login: { id: string; nama: string }[];
};

/** Semua game aktif, atau satu game tertentu walau nonaktif. */
export async function definisiGame(db: DbUmum, gameId?: string): Promise<DefinisiGame[]> {
	const [daftar, rank, atribut, login] = await Promise.all([
		db
			.select({ id: game.id, nama: game.nama })
			.from(game)
			.where(gameId ? eq(game.id, gameId) : eq(game.aktif, true))
			.orderBy(asc(game.urutan), asc(game.nama)),
		db.select().from(gameRank).orderBy(asc(gameRank.urutan)),
		db.select().from(gameAtribut).orderBy(asc(gameAtribut.urutan)),
		db.select().from(gameJenisLogin).orderBy(asc(gameJenisLogin.nama))
	]);
	return daftar.map((g) => ({
		...g,
		rank: rank.filter((r) => r.gameId === g.id).map(({ id, nama }) => ({ id, nama })),
		atribut: atribut
			.filter((a) => a.gameId === g.id)
			.map(({ id, label, tipe }) => ({ id, label, tipe })),
		login: login.filter((l) => l.gameId === g.id).map(({ id, nama }) => ({ id, nama }))
	}));
}

// ---------- Pemeriksaan isian ----------

export type IsianMentah = {
	nama: string;
	harga: string;
	rankId: string;
	keunggulan: string[];
	/** Satu item per baris. */
	itemLangka: string;
	catatan: string;
	unggulan: boolean;
	atribut: Record<string, string>;
	login: string[];
};
export type IsianAkun = {
	nama: string;
	harga: number;
	rankId: string | null;
	keunggulan: string[];
	itemLangka: string[];
	catatan: string;
	unggulan: boolean;
	atribut: { atributId: string; nilai: string }[];
	login: string[];
};
export type GalatAkun = Record<string, string>;

const TOLAK_EMAIL = 'Hapus alamat email dari isian ini. Data login akun tidak boleh disimpan.';
const teks = (maks: number) =>
	v.pipe(
		v.string(),
		v.trim(),
		v.maxLength(maks, `Maksimal ${maks} karakter.`),
		v.check((t) => !berpolaEmail(t), TOLAK_EMAIL)
	);
const Nama = v.pipe(
	teks(80),
	v.minLength(1, 'Isi nama akun.'),
	v.regex(/[a-z0-9]/i, 'Nama akun perlu memuat huruf atau angka.')
);
const Harga = v.pipe(
	v.string(),
	v.transform(bacaAngka),
	v.number('Tulis harga dengan angka saja, misalnya 1500000 atau 1.500.000.'),
	v.minValue(1, 'Harga harus lebih dari 0.'),
	v.maxValue(MAKS_HARGA, 'Harga maksimal Rp 1.000.000.000.')
);
const Keunggulan = v.pipe(
	v.array(teks(40)),
	v.transform((k) => k.filter(Boolean)),
	v.maxLength(3, 'Keunggulan maksimal 3.')
);
const ItemLangka = v.pipe(
	v.string(),
	v.transform((t) => [
		...new Set(
			t
				.split(/\r?\n/)
				.map((b) => b.trim())
				.filter(Boolean)
		)
	]),
	v.maxLength(MAKS_ITEM, `Maksimal ${MAKS_ITEM} item.`),
	v.array(teks(80))
);
const Catatan = v.pipe(
	v.string(),
	v.transform((t) => t.replace(/\r\n?/g, '\n')),
	teks(2000)
);

/** Memeriksa isian terhadap definisi gamenya. Kunci galat sama dengan nama kolom di formulir. */
export function periksaIsian(
	def: DefinisiGame,
	m: IsianMentah
): { isi: IsianAkun } | { galat: GalatAkun } {
	const galat: GalatAkun = {};
	const ambil = <S extends v.GenericSchema>(kolom: string, skema: S, nilai: unknown) => {
		const h = v.safeParse(skema, nilai);
		if (!h.success) galat[kolom] = h.issues[0].message;
		return h.output as v.InferOutput<S>;
	};

	const isi: IsianAkun = {
		nama: ambil('nama', Nama, m.nama),
		harga: ambil('harga', Harga, m.harga),
		rankId: m.rankId || null,
		keunggulan: ambil('keunggulan', Keunggulan, m.keunggulan),
		itemLangka: ambil('itemLangka', ItemLangka, m.itemLangka),
		catatan: ambil('catatan', Catatan, m.catatan),
		unggulan: m.unggulan,
		atribut: [],
		login: [...new Set(m.login)]
	};
	if (isi.rankId && !def.rank.some((r) => r.id === isi.rankId))
		galat.rankId = 'Rank ini tidak ada di game yang dipilih. Pilih lagi.';
	if (isi.login.some((id) => !def.login.some((l) => l.id === id)))
		galat.login = 'Jenis login ini tidak ada di game yang dipilih. Pilih lagi.';
	for (const a of def.atribut) {
		const mentah = (m.atribut[a.id] ?? '').trim();
		if (!mentah) continue;
		if (a.tipe === 'angka') {
			const angka = bacaAngka(mentah);
			if (angka === null) galat[`atribut-${a.id}`] = 'Tulis dengan angka saja, misalnya 120.';
			else isi.atribut.push({ atributId: a.id, nilai: String(angka) });
		} else {
			isi.atribut.push({ atributId: a.id, nilai: ambil(`atribut-${a.id}`, teks(60), mentah) });
		}
	}
	return Object.keys(galat).length ? { galat } : { isi };
}

// ---------- Membaca ----------

export function daftarAkun(db: DbUmum, saring: { arsip: boolean; cari: string }) {
	const pola = `%${saring.cari.replace(/[\\%_]/g, '\\$&')}%`;
	return db
		.select({
			id: akun.id,
			kode: akun.kode,
			nama: akun.nama,
			game: game.nama,
			rank: gameRank.nama,
			harga: akun.harga,
			status: akun.status,
			terbit: akun.terbit,
			unggulan: akun.unggulan,
			diperbaruiPada: akun.diperbaruiPada
		})
		.from(akun)
		.innerJoin(game, eq(game.id, akun.gameId))
		.leftJoin(gameRank, eq(gameRank.id, akun.rankId))
		.where(
			and(
				saring.arsip ? isNotNull(akun.diarsipkanPada) : isNull(akun.diarsipkanPada),
				saring.cari
					? or(ilike(akun.kode, pola), ilike(akun.nama, pola), ilike(game.nama, pola))
					: undefined
			)
		)
		.orderBy(desc(akun.dibuatPada), desc(akun.kode));
}

export async function bacaAkun(db: DbUmum, id: string) {
	const [[a], atribut, login, [f]] = await Promise.all([
		db.select().from(akun).where(eq(akun.id, id)),
		db.select().from(akunAtribut).where(eq(akunAtribut.akunId, id)),
		db.select().from(akunJenisLogin).where(eq(akunJenisLogin.akunId, id)),
		db
			.select({ jumlah: count(), diperiksa: count(foto.diperiksaPada) })
			.from(foto)
			.where(eq(foto.akunId, id))
	]);
	if (!a) return null;
	return {
		...a,
		atribut: Object.fromEntries(atribut.map((x) => [x.atributId, x.nilai])),
		login: login.map((l) => l.jenisLoginId),
		foto: f ?? { jumlah: 0, diperiksa: 0 }
	};
}

// ---------- Menulis ----------

const kueriRincian = (d: DbUmum, akunId: string, isi: IsianAkun) => [
	...(isi.atribut.length
		? [d.insert(akunAtribut).values(isi.atribut.map((a) => ({ akunId, ...a })))]
		: []),
	...(isi.login.length
		? [d.insert(akunJenisLogin).values(isi.login.map((jenisLoginId) => ({ akunId, jenisLoginId })))]
		: [])
];
const kolomAkun = ({
	nama,
	harga,
	rankId,
	keunggulan,
	itemLangka,
	catatan,
	unggulan
}: IsianAkun) => ({
	nama,
	harga,
	rankId,
	keunggulan,
	itemLangka,
	catatan,
	unggulan
});

/** Membuat draf. Nomor kode dinaikkan dalam transaksi yang sama, jadi tidak pernah kembar. */
export async function tambahAkun(db: DbUmum, gameId: string, isi: IsianAkun): Promise<string> {
	const id = crypto.randomUUID();
	// lpad memotong angka yang lebih panjang, karena itu lebarnya minimal sepanjang nomornya.
	const kode = sql`(select ${game.awalanKode} || '-' || lpad(${game.nomorTerakhir}::text, greatest(4, length(${game.nomorTerakhir}::text)), '0') from ${game} where ${game.id} = ${gameId})`;
	await atomik(db, (d) => [
		d
			.update(game)
			.set({ nomorTerakhir: sql`${game.nomorTerakhir} + 1` })
			.where(eq(game.id, gameId)),
		d.insert(akun).values({
			id,
			gameId,
			kode,
			slug: sql`lower(${kode}) || '-' || ${buatSlug(isi.nama)}::text`,
			...kolomAkun(isi)
		}),
		...kueriRincian(d, id, isi)
	]);
	return id;
}

export async function ubahAkun(db: DbUmum, id: string, isi: IsianAkun): Promise<void> {
	await atomik(db, (d) => [
		d
			.update(akun)
			.set({
				...kolomAkun(isi),
				slug: sql`lower(${akun.kode}) || '-' || ${buatSlug(isi.nama)}::text`,
				diperbaruiPada: sql`now()`
			})
			.where(eq(akun.id, id)),
		d.delete(akunAtribut).where(eq(akunAtribut.akunId, id)),
		d.delete(akunJenisLogin).where(eq(akunJenisLogin.akunId, id)),
		...kueriRincian(d, id, isi)
	]);
}

type Hasil = { kode: string } | { galat: string };
const hasil = (baris: { kode: string }[], galat = SUDAH_TIDAK_ADA): Hasil => baris[0] ?? { galat };
const kembali = { kode: akun.kode };

export const StatusSah = v.picklist(DAFTAR_STATUS);

/** Tanggal pembaruan hanya berubah bila statusnya benar-benar berganti. */
export async function ubahStatus(db: DbUmum, id: string, status: StatusAkun): Promise<Hasil> {
	return hasil(
		await db
			.update(akun)
			.set({
				status,
				diperbaruiPada: sql`case when ${ne(akun.status, status)} then now() else ${akun.diperbaruiPada} end`
			})
			.where(eq(akun.id, id))
			.returning(kembali)
	);
}

export async function ubahUnggulan(db: DbUmum, id: string, unggulan: boolean): Promise<Hasil> {
	return hasil(await db.update(akun).set({ unggulan }).where(eq(akun.id, id)).returning(kembali));
}

/** Akun arsip otomatis ditarik; setelah dipulihkan kembali menjadi draf. */
export async function ubahArsip(db: DbUmum, id: string, arsip: boolean): Promise<Hasil> {
	return hasil(
		await db
			.update(akun)
			.set(arsip ? { diarsipkanPada: sql`now()`, terbit: false } : { diarsipkanPada: null })
			.where(eq(akun.id, id))
			.returning(kembali)
	);
}

/** Terbit hanya bila tidak diarsipkan, punya foto, dan semua fotonya sudah diperiksa. */
export async function terbitkan(db: DbUmum, id: string): Promise<Hasil> {
	const fotoAkun = db.select({ id: foto.id }).from(foto);
	return hasil(
		await db
			.update(akun)
			.set({ terbit: true, diperbaruiPada: sql`now()` })
			.where(
				and(
					eq(akun.id, id),
					isNull(akun.diarsipkanPada),
					exists(fotoAkun.where(eq(foto.akunId, id))),
					notExists(
						db
							.select({ id: foto.id })
							.from(foto)
							.where(and(eq(foto.akunId, id), isNull(foto.diperiksaPada)))
					)
				)
			)
			.returning(kembali),
		'Akun belum bisa diterbitkan. Pastikan ada foto dan semuanya sudah diperiksa.'
	);
}

export async function tarik(db: DbUmum, id: string): Promise<Hasil> {
	return hasil(
		await db.update(akun).set({ terbit: false }).where(eq(akun.id, id)).returning(kembali)
	);
}

/** Baris foto, atribut, dan jenis login ikut terhapus. Kode tidak pernah dipakai ulang. */
export async function hapusAkun(db: DbUmum, id: string): Promise<Hasil> {
	return hasil(await db.delete(akun).where(eq(akun.id, id)).returning(kembali));
}
