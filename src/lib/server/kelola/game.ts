import { and, asc, count, eq, max, notExists, notInArray, sql } from 'drizzle-orm';
import * as v from 'valibot';
import { atomik, galatUnik } from '../db/atomik.ts';
import {
	akun,
	akunAtribut,
	akunJenisLogin,
	game,
	gameAtribut,
	gameJenisLogin,
	gameRank
} from '../db/skema.ts';
import type { DbUmum } from '../db/tipe.ts';

/** Pesan galat untuk admin, atau null bila berhasil. */
export type Galat = string | null;

export const MAKS_ISI_DAFTAR = 50;

const Nama = v.pipe(
	v.string(),
	v.trim(),
	v.minLength(1, 'Isi nama game.'),
	v.maxLength(60, 'Nama game maksimal 60 karakter.'),
	v.regex(/[a-z0-9]/i, 'Nama game perlu memuat huruf atau angka.')
);
const Awalan = v.pipe(
	v.string(),
	v.trim(),
	v.toUpperCase(),
	v.regex(/^[A-Z]{2,6}$/, 'Awalan kode berisi 2 sampai 6 huruf, misalnya ML.')
);
export const IsianGame = v.object({ nama: Nama, awalanKode: Awalan });

export const buatSlug = (nama: string) =>
	nama
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');

const SUDAH_DIPAKAI = 'Nama atau awalan kode ini sudah dipakai game lain.';

export function daftarGame(db: DbUmum) {
	return db
		.select({
			id: game.id,
			nama: game.nama,
			awalanKode: game.awalanKode,
			aktif: game.aktif,
			jumlahAkun: count(akun.id)
		})
		.from(game)
		.leftJoin(akun, eq(akun.gameId, game.id))
		.groupBy(game.id)
		.orderBy(asc(game.urutan), asc(game.nama));
}

export async function bacaGame(db: DbUmum, id: string) {
	const [[g], rank, atribut, login] = await Promise.all([
		db
			.select({
				id: game.id,
				nama: game.nama,
				slug: game.slug,
				awalanKode: game.awalanKode,
				nomorTerakhir: game.nomorTerakhir,
				aktif: game.aktif,
				jumlahAkun: count(akun.id)
			})
			.from(game)
			.leftJoin(akun, eq(akun.gameId, game.id))
			.where(eq(game.id, id))
			.groupBy(game.id),
		db
			.select({ id: gameRank.id, nama: gameRank.nama, dipakai: count(akun.id) })
			.from(gameRank)
			.leftJoin(akun, eq(akun.rankId, gameRank.id))
			.where(eq(gameRank.gameId, id))
			.groupBy(gameRank.id)
			.orderBy(asc(gameRank.urutan)),
		db
			.select({
				id: gameAtribut.id,
				nama: gameAtribut.label,
				tipe: gameAtribut.tipe,
				dipakai: count(akunAtribut.akunId)
			})
			.from(gameAtribut)
			.leftJoin(akunAtribut, eq(akunAtribut.atributId, gameAtribut.id))
			.where(eq(gameAtribut.gameId, id))
			.groupBy(gameAtribut.id)
			.orderBy(asc(gameAtribut.urutan)),
		db
			.select({
				id: gameJenisLogin.id,
				nama: gameJenisLogin.nama,
				dipakai: count(akunJenisLogin.akunId)
			})
			.from(gameJenisLogin)
			.leftJoin(akunJenisLogin, eq(akunJenisLogin.jenisLoginId, gameJenisLogin.id))
			.where(eq(gameJenisLogin.gameId, id))
			.groupBy(gameJenisLogin.id)
			.orderBy(asc(gameJenisLogin.nama))
	]);
	if (!g) return null;
	const { nomorTerakhir, ...sisa } = g;
	// Kode dan tautan yang sudah pernah dibuat tidak boleh berubah arti.
	return { ...sisa, kodeTerkunci: nomorTerakhir > 0, rank, atribut, login };
}

export async function tambahGame(
	db: DbUmum,
	isian: v.InferOutput<typeof IsianGame>
): Promise<{ id: string } | { galat: string }> {
	const [akhir] = await db.select({ urutan: max(game.urutan) }).from(game);
	const [baru] = await db
		.insert(game)
		.values({ ...isian, slug: buatSlug(isian.nama), urutan: (akhir?.urutan ?? -1) + 1 })
		.onConflictDoNothing()
		.returning({ id: game.id });
	return baru ?? { galat: SUDAH_DIPAKAI };
}

export async function ubahGame(
	db: DbUmum,
	id: string,
	isian: { nama: string; awalanKode?: string; aktif: boolean }
): Promise<Galat> {
	const terkunci = sql`${game.nomorTerakhir} > 0`;
	const { nama, aktif, awalanKode } = isian;
	try {
		const hasil = await db
			.update(game)
			.set({
				nama,
				aktif,
				slug: sql`case when ${terkunci} then ${game.slug} else ${buatSlug(nama)} end`,
				...(awalanKode && {
					awalanKode: sql`case when ${terkunci} then ${game.awalanKode} else ${awalanKode} end`
				})
			})
			.where(eq(game.id, id))
			.returning({ id: game.id });
		return hasil.length ? null : 'Game ini sudah tidak ada.';
	} catch (e) {
		if (galatUnik(e)) return SUDAH_DIPAKAI;
		throw e;
	}
}

/** Hanya berhasil bila game tidak punya akun sama sekali, termasuk yang diarsipkan. */
export async function hapusGame(db: DbUmum, id: string): Promise<Galat> {
	const punyaAkun = db.select({ id: akun.id }).from(akun).where(eq(akun.gameId, id));
	const hasil = await db
		.delete(game)
		.where(and(eq(game.id, id), notExists(punyaAkun)))
		.returning({ id: game.id });
	return hasil.length
		? null
		: 'Game ini masih punya akun, jadi tidak bisa dihapus. Nonaktifkan saja.';
}

export async function geserGame(db: DbUmum, id: string, arah: 'naik' | 'turun'): Promise<void> {
	const urut = (await daftarGame(db)).map((g) => g.id);
	const dari = urut.indexOf(id);
	const ke = dari + (arah === 'naik' ? -1 : 1);
	if (dari < 0 || ke < 0 || ke >= urut.length) return;
	[urut[dari], urut[ke]] = [urut[ke], urut[dari]];
	await atomik(db, (d) =>
		urut.map((g, urutan) => d.update(game).set({ urutan }).where(eq(game.id, g)))
	);
}

// ---------- Daftar milik game: rank, atribut, jenis login ----------

export const JENIS_DAFTAR = ['rank', 'atribut', 'login'] as const;
export type JenisDaftar = (typeof JENIS_DAFTAR)[number];
const SEBUTAN: Record<JenisDaftar, string> = {
	rank: 'Rank',
	atribut: 'Atribut',
	login: 'Jenis login'
};

const IsiDaftar = v.array(
	v.object({
		id: v.union([v.literal(''), v.pipe(v.string(), v.uuid())]),
		nama: v.pipe(v.string(), v.trim(), v.maxLength(40)),
		tipe: v.optional(v.picklist(['teks', 'angka']), 'teks'),
		asal: v.optional(v.string(), '')
	})
);
export type BarisDaftar = Omit<v.InferInput<typeof IsiDaftar>[number], 'asal'>;

type BarisPecah = BarisDaftar & { asal?: string };

/**
 * "Google, Facebook" menjadi dua baris. Baris pertama mempertahankan id lama; `asal` pada baris
 * berikutnya menunjuk id itu, supaya akun yang memakainya mendapat semua pilihannya.
 */
function pecahKoma(baris: BarisDaftar[]): BarisPecah[] {
	return baris.flatMap((b): BarisPecah[] => {
		const nama = b.nama
			.split(',')
			.map((n) => n.trim())
			.filter((n, i, semua) => {
				const sama = (m: string) => m.toLowerCase() === n.toLowerCase();
				return n && semua.findIndex(sama) === i;
			});
		if (nama.length < 2) return [{ ...b, nama: nama[0] ?? '' }];
		return nama.map((n, i) => (i ? { id: '', nama: n, asal: b.id } : { ...b, nama: n }));
	});
}

/** Mengganti seluruh isi daftar sesuai urutan yang dikirim. Id lama dipertahankan. */
export async function simpanDaftar(
	db: DbUmum,
	gameId: string,
	jenis: JenisDaftar,
	mentah: BarisDaftar[]
): Promise<Galat> {
	const sah = v.safeParse(IsiDaftar, jenis === 'login' ? pecahKoma(mentah) : mentah);
	if (!sah.success) return 'Ada isian yang tidak sah. Setiap nama maksimal 40 karakter.';
	const isi = sah.output.filter((b) => b.id || b.nama);
	const sebutan = SEBUTAN[jenis];

	if (isi.length > MAKS_ISI_DAFTAR) return `${sebutan} maksimal ${MAKS_ISI_DAFTAR} baris.`;
	if (isi.some((b) => !b.nama)) return `${sebutan} tidak boleh kosong. Isi namanya atau hapus.`;
	if (isi.some((b) => b.nama.includes('@')))
		return 'Tulis nama metodenya saja, misalnya Google. Jangan menulis alamat email.';
	const kembar = isi.find(
		(b, i) => isi.findIndex((c) => c.nama.toLowerCase() === b.nama.toLowerCase()) !== i
	);
	if (kembar) return `${sebutan} "${kembar.nama}" tertulis dua kali.`;

	const sekarang = await bacaGame(db, gameId);
	if (!sekarang) return 'Game ini sudah tidak ada.';
	const lama = new Map<string, { nama: string; dipakai: number; tipe?: string }>(
		sekarang[jenis].map((b) => [b.id, b])
	);
	const idDikirim = isi.filter((b) => b.id).map((b) => b.id);
	if (new Set(idDikirim).size !== idDikirim.length || idDikirim.some((id) => !lama.has(id)))
		return 'Daftar ini berubah di tempat lain. Muat ulang halaman, lalu coba lagi.';
	for (const [id, b] of lama) {
		if (b.dipakai && !idDikirim.includes(id))
			return `${sebutan} "${b.nama}" masih dipakai ${b.dipakai} akun, jadi tidak bisa dihapus.`;
	}
	if (
		jenis === 'atribut' &&
		isi.some((b) => lama.get(b.id)?.dipakai && lama.get(b.id)?.tipe !== b.tipe)
	)
		return 'Tipe atribut yang sudah dipakai akun tidak bisa diganti.';

	const baris = isi.map((b, urutan) => ({
		id: b.id || crypto.randomUUID(),
		gameId,
		nama: b.nama,
		tipe: b.tipe,
		asal: b.asal,
		urutan
	}));
	const tetap = baris.map((b) => b.id);

	// Nama lama disamarkan dulu supaya dua nama bisa ditukar tanpa melanggar aturan unik.
	await atomik(db, (d) => {
		switch (jenis) {
			case 'rank':
				return [
					d
						.delete(gameRank)
						.where(and(eq(gameRank.gameId, gameId), notInArray(gameRank.id, tetap))),
					d
						.update(gameRank)
						.set({ nama: sql`${gameRank.id}::text` })
						.where(eq(gameRank.gameId, gameId)),
					...baris.map(({ id, nama, urutan }) =>
						d
							.insert(gameRank)
							.values({ id, gameId, nama, urutan })
							.onConflictDoUpdate({ target: gameRank.id, set: { nama, urutan } })
					)
				];
			case 'atribut':
				return [
					d
						.delete(gameAtribut)
						.where(and(eq(gameAtribut.gameId, gameId), notInArray(gameAtribut.id, tetap))),
					d
						.update(gameAtribut)
						.set({ label: sql`${gameAtribut.id}::text` })
						.where(eq(gameAtribut.gameId, gameId)),
					...baris.map(({ id, nama: label, tipe, urutan }) =>
						d
							.insert(gameAtribut)
							.values({ id, gameId, label, tipe, urutan })
							.onConflictDoUpdate({ target: gameAtribut.id, set: { label, tipe, urutan } })
					)
				];
			case 'login':
				return [
					d
						.delete(gameJenisLogin)
						.where(and(eq(gameJenisLogin.gameId, gameId), notInArray(gameJenisLogin.id, tetap))),
					d
						.update(gameJenisLogin)
						.set({ nama: sql`${gameJenisLogin.id}::text` })
						.where(eq(gameJenisLogin.gameId, gameId)),
					...baris.map(({ id, nama }) =>
						d
							.insert(gameJenisLogin)
							.values({ id, gameId, nama })
							.onConflictDoUpdate({ target: gameJenisLogin.id, set: { nama } })
					),
					...baris
						.filter((b) => b.asal)
						.map((b) =>
							d.insert(akunJenisLogin).select(
								d
									.select({
										akunId: akunJenisLogin.akunId,
										jenisLoginId: sql<string>`${b.id}::uuid`.as('jenis_login_id')
									})
									.from(akunJenisLogin)
									.where(eq(akunJenisLogin.jenisLoginId, b.asal))
							)
						)
				];
		}
	});
	return null;
}
