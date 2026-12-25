import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { isiDataAwal } from './data-awal.ts';
import * as skema from './skema.ts';

const { akun, foto, game, gameRank, pengaturan } = skema;
const db = drizzle(new PGlite({ extensions: { pgcrypto } }), { schema: skema });
let ml: string;
let nte: string;
let nomor = 0;

/** Drizzle membungkus galat Postgres; nama aturannya ada di penyebabnya. */
async function aturanDilanggar(kerja: PromiseLike<unknown>): Promise<string | undefined> {
	try {
		await kerja;
		return undefined;
	} catch (e) {
		return ((e as Error).cause as { constraint?: string }).constraint;
	}
}

const buatAkun = (isi: Partial<typeof akun.$inferInsert> = {}) => {
	nomor += 1;
	const kode = `ML-${String(nomor).padStart(4, '0')}`;
	return db
		.insert(akun)
		.values({
			kode,
			slug: kode.toLowerCase(),
			gameId: ml,
			nama: 'Akun contoh',
			harga: 1000,
			...isi
		})
		.returning();
};
const isiFoto = (akunId: string, kunciAsli: string) => ({
	akunId,
	kunciAsli,
	lebar: 1920,
	tinggi: 1080,
	ukuranByte: 1000
});

beforeAll(async () => {
	await migrate(db, { migrationsFolder: './migrasi/neon' });
	await isiDataAwal(db);
	const daftar = await db.select().from(game).orderBy(game.urutan);
	[ml, nte] = daftar.map((g) => g.id);
}, 30_000);

beforeEach(async () => {
	await db.delete(akun);
});

describe('data awal', () => {
	it('tidak menggandakan atau menimpa perubahan admin saat dijalankan lagi', async () => {
		await db.delete(gameRank).where(eq(gameRank.nama, 'Warrior'));
		await db.update(pengaturan).set({ nomorWa: '6281234567890' });
		expect(await isiDataAwal(db)).toEqual([]);
		expect(await db.$count(game)).toBe(2);
		expect(await db.$count(gameRank)).toBe(9);
		expect((await db.select().from(pengaturan))[0].nomorWa).toBe('6281234567890');
	});
});

describe('aturan akun', () => {
	it('menerima akun yang sah dengan status bawaan tersedia dan belum terbit', async () => {
		const [a] = await buatAkun();
		expect(a).toMatchObject({ status: 'tersedia', terbit: false, keunggulan: [] });
	});

	it('menolak harga nol, kode ganda, dan kode yang tidak sah', async () => {
		expect(await aturanDilanggar(buatAkun({ harga: 0 }))).toBe('akun_harga_positif');
		expect(await aturanDilanggar(buatAkun({ kode: 'ml-1' }))).toBe('akun_kode_sah');
		await buatAkun({ kode: 'ML-9999' });
		expect(await aturanDilanggar(buatAkun({ kode: 'ML-9999' }))).toBe('akun_kode_unique');
	});

	it('menolak status di luar daftar', async () => {
		await expect(buatAkun({ status: 'hilang' as never })).rejects.toThrow();
	});

	it('membatasi keunggulan sampai tiga', async () => {
		expect(await aturanDilanggar(buatAkun({ keunggulan: ['a', 'b', 'c'] }))).toBeUndefined();
		expect(await aturanDilanggar(buatAkun({ keunggulan: ['a', 'b', 'c', 'd'] }))).toBe(
			'akun_keunggulan_maks_3'
		);
	});

	it('menolak rank milik game lain', async () => {
		const [rank] = await db.select().from(gameRank).where(eq(gameRank.nama, 'Mythic'));
		expect(await aturanDilanggar(buatAkun({ rankId: rank.id }))).toBeUndefined();
		expect(await aturanDilanggar(buatAkun({ rankId: rank.id, gameId: nte }))).toBe(
			'akun_rank_segame_fk'
		);
	});

	it('tidak mengizinkan akun arsip tetap terbit', async () => {
		expect(await aturanDilanggar(buatAkun({ terbit: true, diarsipkanPada: new Date() }))).toBe(
			'akun_arsip_tidak_terbit'
		);
	});

	it('menolak penghapusan game yang masih punya akun', async () => {
		await buatAkun();
		expect(await aturanDilanggar(db.delete(game).where(eq(game.id, ml)))).toBe(
			'akun_game_id_game_id_fk'
		);
	});
});

describe('aturan foto', () => {
	it('hanya mengizinkan satu sampul per akun', async () => {
		const [a] = await buatAkun();
		const [b] = await buatAkun();
		await db
			.insert(foto)
			.values([
				{ ...isiFoto(a.id, 'a1'), sampul: true },
				{ ...isiFoto(a.id, 'a2') },
				{ ...isiFoto(a.id, 'a3') },
				{ ...isiFoto(b.id, 'b1'), sampul: true }
			]);
		expect(
			await aturanDilanggar(db.insert(foto).values({ ...isiFoto(a.id, 'a4'), sampul: true }))
		).toBe('foto_satu_sampul_idx');
	});

	it('menolak tanda diperiksa tanpa versi publik', async () => {
		const [a] = await buatAkun();
		expect(
			await aturanDilanggar(
				db.insert(foto).values({ ...isiFoto(a.id, 'c1'), diperiksaPada: new Date() })
			)
		).toBe('foto_diperiksa_punya_versi_publik');
	});

	it('ikut terhapus bersama akunnya', async () => {
		const [a] = await buatAkun();
		await db.insert(foto).values(isiFoto(a.id, 'd1'));
		await db.delete(akun).where(eq(akun.id, a.id));
		expect(await db.$count(foto)).toBe(0);
	});
});

describe('aturan pengaturan', () => {
	it('hanya satu baris, dengan nomor berformat 628 dan jam yang sah', async () => {
		expect(await aturanDilanggar(db.insert(pengaturan).values({ id: 2 }))).toBe(
			'pengaturan_satu_baris'
		);
		expect(await aturanDilanggar(db.update(pengaturan).set({ nomorWa: '081234567890' }))).toBe(
			'pengaturan_wa_sah'
		);
		expect(await aturanDilanggar(db.update(pengaturan).set({ jamBuka: '25:00' }))).toBe(
			'pengaturan_jam_sah'
		);
	});
});

describe('skema D1', () => {
	const d1 = new DatabaseSync(':memory:');
	d1.exec(readFileSync('./migrasi/d1/0001_awal.sql', 'utf8'));

	it('menambah hitungan harian tanpa baris ganda', () => {
		const tambah = d1.prepare(
			`INSERT INTO hitungan_harian (tanggal, kode_akun, klik_wa) VALUES ('2026-12-24', 'ML-0001', 1)
			 ON CONFLICT DO UPDATE SET klik_wa = klik_wa + 1`
		);
		tambah.run();
		tambah.run();
		expect({ ...d1.prepare('SELECT klik_wa, kunjungan FROM hitungan_harian').get() }).toEqual({
			klik_wa: 2,
			kunjungan: 0
		});
	});

	it('menolak tanggal yang tidak sah', () => {
		expect(() =>
			d1.exec(`INSERT INTO hitungan_harian (tanggal, kode_akun) VALUES ('24-12-2026', 'ML-0001')`)
		).toThrow(/CHECK/);
	});
});
