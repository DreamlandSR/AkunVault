import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import * as v from 'valibot';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import * as skema from '../db/skema.ts';
import {
	bacaGame,
	buatSlug,
	daftarGame,
	geserGame,
	hapusGame,
	IsianGame,
	MAKS_ISI_DAFTAR,
	simpanDaftar,
	tambahGame,
	ubahGame
} from './game.ts';
import { bacaPengaturan, IsianPengaturan, simpanPengaturan } from './pengaturan.ts';

const db = drizzle(new PGlite({ extensions: { pgcrypto } }), { schema: skema });
let id: string;

const tambah = async (nama: string, awalanKode: string) => {
	const hasil = await tambahGame(db, { nama, awalanKode });
	if ('galat' in hasil) throw new Error(hasil.galat);
	return hasil.id;
};
const baru = (...nama: string[]) => nama.map((n) => ({ id: '', nama: n }));
const isi = async (jenis: 'rank' | 'atribut' | 'login') => (await bacaGame(db, id))![jenis];
const buatAkun = async (rankId?: string) => {
	const [a] = await db
		.insert(skema.akun)
		.values({ kode: 'UJI-0001', slug: 'uji', gameId: id, rankId, nama: 'Akun uji', harga: 1000 })
		.returning();
	await db.update(skema.game).set({ nomorTerakhir: 1 });
	return a.id;
};

beforeAll(async () => {
	await migrate(db, { migrationsFolder: './migrasi/neon' });
}, 30_000);
beforeEach(async () => {
	await db.delete(skema.akun);
	await db.delete(skema.game);
	id = await tambah('Game Uji', 'UJI');
});

describe('game', () => {
	it('merapikan isian dan membuat slug', () => {
		expect(v.parse(IsianGame, { nama: ' Pokémon Unite! ', awalanKode: 'pu ' })).toEqual({
			nama: 'Pokémon Unite!',
			awalanKode: 'PU'
		});
		expect(buatSlug('Pokémon: Unite!')).toBe('pokemon-unite');
		for (const salah of [
			{ nama: ' ', awalanKode: 'ML' },
			{ nama: '!!!', awalanKode: 'ML' },
			{ nama: 'Game', awalanKode: 'M1' }
		])
			expect(v.safeParse(IsianGame, salah).success).toBe(false);
	});

	it('menolak nama atau awalan yang sudah dipakai', async () => {
		expect(await tambahGame(db, { nama: 'game uji', awalanKode: 'LAIN' })).toHaveProperty('galat');
		expect(await tambahGame(db, { nama: 'Lain', awalanKode: 'UJI' })).toHaveProperty('galat');
		const lain = await tambah('Lain', 'LAIN');
		expect(await ubahGame(db, lain, { nama: 'Game Uji', aktif: true })).toMatch(/sudah dipakai/);
	});

	it('mengunci awalan dan slug setelah ada kode yang dibuat', async () => {
		await ubahGame(db, id, { nama: 'Nama Dua', awalanKode: 'DUA', aktif: true });
		expect(await bacaGame(db, id)).toMatchObject({ slug: 'nama-dua', awalanKode: 'DUA' });
		await buatAkun();
		await ubahGame(db, id, { nama: 'Nama Tiga', awalanKode: 'TIGA', aktif: false });
		expect(await bacaGame(db, id)).toMatchObject({
			nama: 'Nama Tiga',
			slug: 'nama-dua',
			awalanKode: 'DUA',
			aktif: false,
			kodeTerkunci: true,
			jumlahAkun: 1
		});
	});

	it('tidak menghapus game yang punya akun, termasuk akun arsip', async () => {
		const akunId = await buatAkun();
		await db.update(skema.akun).set({ diarsipkanPada: new Date() });
		expect(await hapusGame(db, id)).toMatch(/masih punya akun/);
		expect(await db.$count(skema.game)).toBe(1);
		expect(akunId).toBeTruthy();
		await db.delete(skema.akun);
		expect(await hapusGame(db, id)).toBeNull();
		expect(await db.$count(skema.game)).toBe(0);
	});

	it('menggeser urutan dan mengabaikan geseran di ujung', async () => {
		const dua = await tambah('Dua', 'DUA');
		await tambah('Tiga', 'TIGA');
		await geserGame(db, dua, 'naik');
		await geserGame(db, dua, 'naik');
		expect((await daftarGame(db)).map((g) => g.nama)).toEqual(['Dua', 'Game Uji', 'Tiga']);
	});
});

describe('daftar milik game', () => {
	it('menambah, menukar nama, mengurutkan, dan menghapus tanpa mengganti id', async () => {
		expect(await simpanDaftar(db, id, 'rank', baru('Epic', 'Legend', 'Mythic', ''))).toBeNull();
		const [a, b, c] = await isi('rank');
		expect([a.nama, b.nama, c.nama]).toEqual(['Epic', 'Legend', 'Mythic']);
		const kirim = [
			{ id: c.id, nama: 'Mythic' },
			{ id: a.id, nama: 'Legend' },
			{ id: b.id, nama: 'Epic' }
		];
		expect(await simpanDaftar(db, id, 'rank', kirim)).toBeNull();
		expect((await isi('rank')).map(({ id, nama }) => ({ id, nama }))).toEqual(kirim);
		expect(await simpanDaftar(db, id, 'rank', [])).toBeNull();
		expect(await isi('rank')).toEqual([]);
	});

	it('menyimpan tipe atribut dan jenis login', async () => {
		await simpanDaftar(db, id, 'atribut', [
			{ id: '', nama: 'Skin', tipe: 'angka' },
			{ id: '', nama: 'Server', tipe: 'teks' }
		]);
		expect((await isi('atribut')).map((x) => [x.nama, 'tipe' in x && x.tipe])).toEqual([
			['Skin', 'angka'],
			['Server', 'teks']
		]);
		expect(await simpanDaftar(db, id, 'login', baru('Google'))).toBeNull();
		expect((await isi('login')).map((x) => x.nama)).toEqual(['Google']);
	});

	it('memecah jenis login di tanda koma, termasuk untuk akun yang memakainya', async () => {
		expect(await simpanDaftar(db, id, 'login', baru('Google'))).toBeNull();
		const [l] = await isi('login');
		const akunId = await buatAkun();
		await db.insert(skema.akunJenisLogin).values({ akunId, jenisLoginId: l.id });
		expect(
			await simpanDaftar(db, id, 'login', [
				{ id: l.id, nama: 'Google, Facebook ,, google,Apple' },
				...baru('Moonton, TikTok')
			])
		).toBeNull();
		const hasil = await isi('login');
		expect(hasil.map(({ nama, dipakai }) => [nama, dipakai])).toEqual([
			['Apple', 1],
			['Facebook', 1],
			['Google', 1],
			['Moonton', 0],
			['TikTok', 0]
		]);
		expect(hasil[2].id).toBe(l.id);
		// Koma hanya memisahkan jenis login.
		await simpanDaftar(db, id, 'rank', baru('Epic, V'));
		expect((await isi('rank')).map((r) => r.nama)).toEqual(['Epic, V']);
	});

	it('menolak menghapus isi yang masih dipakai akun', async () => {
		await simpanDaftar(db, id, 'rank', baru('Epic'));
		await simpanDaftar(db, id, 'atribut', [{ id: '', nama: 'Skin', tipe: 'angka' }]);
		await simpanDaftar(db, id, 'login', baru('Google'));
		const [[r], [a], [l]] = await Promise.all([isi('rank'), isi('atribut'), isi('login')]);
		const akunId = await buatAkun(r.id);
		await db.insert(skema.akunAtribut).values({ akunId, atributId: a.id, nilai: '10' });
		await db.insert(skema.akunJenisLogin).values({ akunId, jenisLoginId: l.id });

		for (const jenis of ['rank', 'atribut', 'login'] as const) {
			expect(await simpanDaftar(db, id, jenis, [])).toMatch(/masih dipakai 1 akun/);
			expect(await isi(jenis)).toHaveLength(1);
		}
		expect(
			await simpanDaftar(db, id, 'atribut', [{ id: a.id, nama: 'Skin', tipe: 'teks' }])
		).toMatch(/Tipe atribut/);
		expect(await simpanDaftar(db, id, 'rank', [{ id: r.id, nama: 'Epik' }])).toBeNull();
	});

	it('menolak isian yang salah', async () => {
		const lain = await tambah('Lain', 'LAIN');
		await simpanDaftar(db, lain, 'rank', baru('Milik lain'));
		const milikLain = (await bacaGame(db, lain))!.rank[0].id;
		const coba = (b: { id: string; nama: string }[]) => simpanDaftar(db, id, 'login', b);
		expect(await coba(baru('Google', 'google'))).toMatch(/dua kali/);
		expect(await coba(baru('contoh@example.com'))).toMatch(/email/);
		expect(await coba(baru('x'.repeat(41)))).toMatch(/40 karakter/);
		expect(
			await coba(baru(...Array.from({ length: MAKS_ISI_DAFTAR + 1 }, (_, i) => `n${i}`)))
		).toMatch(/maksimal/);
		expect(await simpanDaftar(db, id, 'rank', [{ id: milikLain, nama: 'Ambil' }])).toMatch(
			/berubah di tempat lain/
		);
		await simpanDaftar(db, id, 'rank', baru('Epic'));
		expect(
			await simpanDaftar(db, id, 'rank', [{ id: (await isi('rank'))[0].id, nama: ' ' }])
		).toMatch(/tidak boleh kosong/);
	});
});

describe('pengaturan', () => {
	const isian = {
		nomorWa: '0812-0000-0000',
		jamBuka: '07:00',
		jamTutup: '22:00',
		caraLangsung: ' Satu\r\nDua ',
		caraRekber: '',
		garansi: '',
		privasi: '',
		caraLangsungEn: ' One\r\nTwo ',
		caraRekberEn: '',
		garansiEn: '',
		privasiEn: ''
	};

	it('menyimpan nomor 08… sebagai 628…', async () => {
		await simpanPengaturan(db, v.parse(IsianPengaturan, isian));
		await simpanPengaturan(db, v.parse(IsianPengaturan, { ...isian, jamTutup: '21:00' }));
		expect(await bacaPengaturan(db)).toMatchObject({
			nomorWa: '6281200000000',
			jamTutup: '21:00',
			caraLangsung: 'Satu\nDua',
			caraLangsungEn: 'One\nTwo'
		});
	});

	it('menunjuk isian yang salah', () => {
		const galat = (ubah: object) => {
			const h = v.safeParse(IsianPengaturan, { ...isian, ...ubah });
			return h.success ? {} : v.flatten<typeof IsianPengaturan>(h.issues).nested;
		};
		expect(galat({ nomorWa: '123' })).toHaveProperty('nomorWa');
		expect(galat({ jamBuka: '25:00' })).toHaveProperty('jamBuka');
		expect(galat({ jamTutup: '07:00' })).toHaveProperty('jamTutup');
		expect(galat({ garansi: 'x'.repeat(5001) })).toHaveProperty('garansi');
		expect(galat({ garansiEn: 'x'.repeat(5001) })).toHaveProperty('garansiEn');
	});
});
