import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { eq } from 'drizzle-orm';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import * as skema from '../db/skema.ts';
import {
	bacaAkun,
	berpolaEmail,
	daftarAkun,
	type DefinisiGame,
	definisiGame,
	hapusAkun,
	type IsianAkun,
	type IsianMentah,
	periksaIsian,
	tambahAkun,
	tarik,
	terbitkan,
	ubahAkun,
	ubahArsip,
	ubahStatus,
	ubahUnggulan
} from './akun.ts';
import { simpanDaftar, tambahGame } from './game.ts';

const db = drizzle(new PGlite({ extensions: { pgcrypto } }), { schema: skema });
let def: DefinisiGame;

const mentah = (ubah: Partial<IsianMentah> = {}): IsianMentah => ({
	nama: 'Akun Sultan',
	harga: '1.500.000',
	rankId: def.rank[0].id,
	keunggulan: ['Skin langka', '', ' '],
	itemLangka: 'Item satu\r\n\r\nItem dua\nItem satu',
	catatan: '',
	unggulan: false,
	atribut: { [def.atribut[0].id]: '1.200', [def.atribut[1].id]: ' Asia ' },
	login: [def.login[0].id],
	...ubah
});
const isian = (ubah: Partial<IsianMentah> = {}): IsianAkun => {
	const h = periksaIsian(def, mentah(ubah));
	if ('galat' in h) throw new Error(JSON.stringify(h.galat));
	return h.isi;
};
const galat = (ubah: Partial<IsianMentah>) => {
	const h = periksaIsian(def, mentah(ubah));
	return 'galat' in h ? h.galat : {};
};
const tambahFoto = (akunId: string, kunci: string, diperiksa: boolean) =>
	db.insert(skema.foto).values({
		akunId,
		kunciAsli: `asli-${kunci}`,
		kunciPublik: diperiksa ? kunci : null,
		diperiksaPada: diperiksa ? new Date() : null,
		lebar: 10,
		tinggi: 10,
		ukuranByte: 10
	});

beforeAll(async () => {
	await migrate(db, { migrationsFolder: './migrasi/neon' });
}, 30_000);
beforeEach(async () => {
	await db.delete(skema.akun);
	await db.delete(skema.game);
	const g = await tambahGame(db, { nama: 'Game Uji', awalanKode: 'UJI' });
	if ('galat' in g) throw new Error(g.galat);
	await simpanDaftar(db, g.id, 'rank', [{ id: '', nama: 'Epic' }]);
	await simpanDaftar(db, g.id, 'atribut', [
		{ id: '', nama: 'Skin', tipe: 'angka' },
		{ id: '', nama: 'Server', tipe: 'teks' }
	]);
	await simpanDaftar(db, g.id, 'login', [{ id: '', nama: 'Google' }]);
	[def] = await definisiGame(db);
});

describe('pemeriksaan isian akun', () => {
	it('merapikan isian', () => {
		expect(isian()).toMatchObject({
			harga: 1_500_000,
			keunggulan: ['Skin langka'],
			itemLangka: ['Item satu', 'Item dua'],
			atribut: [{ nilai: '1200' }, { nilai: 'Asia' }]
		});
	});

	it('menolak alamat email di setiap isian teks', () => {
		const email = 'pakai contoh@example.com';
		expect(Object.keys(galat({ nama: email }))).toEqual(['nama']);
		expect(Object.keys(galat({ keunggulan: ['a', email] }))).toEqual(['keunggulan']);
		expect(Object.keys(galat({ itemLangka: `satu\n${email}` }))).toEqual(['itemLangka']);
		expect(Object.keys(galat({ catatan: `baris\n${email}` }))).toEqual(['catatan']);
		const server = def.atribut[1].id;
		expect(Object.keys(galat({ atribut: { [server]: email } }))).toEqual([`atribut-${server}`]);
	});

	it('mengenali email tanpa salah menuduh teks biasa', () => {
		for (const x of ['a@b.co', 'nama @ gmail.com', 'A.B+c@mail.example.id'])
			expect(berpolaEmail(x), x).toBe(true);
		for (const x of ['Skin @ 50.000', 'IG @namatoko', 'v1.2.3', '@', 'rate 60% @ epic'])
			expect(berpolaEmail(x), x).toBe(false);
	});

	it('menunjuk isian yang salah', () => {
		const lain = crypto.randomUUID();
		expect(galat({ nama: ' ' })).toHaveProperty('nama');
		expect(galat({ harga: '1,5jt' })).toHaveProperty('harga');
		expect(galat({ harga: '0' })).toHaveProperty('harga');
		expect(galat({ harga: '1000000001' })).toHaveProperty('harga');
		expect(galat({ rankId: lain })).toHaveProperty('rankId');
		expect(galat({ login: [lain] })).toHaveProperty('login');
		expect(galat({ keunggulan: ['a', 'b', 'c', 'd'] })).toHaveProperty('keunggulan');
		expect(galat({ atribut: { [def.atribut[0].id]: 'banyak' } })).toHaveProperty(
			`atribut-${def.atribut[0].id}`
		);
	});
});

describe('akun', () => {
	it('dibuat sebagai draf dengan kode berurutan yang tidak dipakai ulang', async () => {
		const satu = await tambahAkun(db, def.id, isian());
		const a = await bacaAkun(db, satu);
		expect(a).toMatchObject({
			kode: 'UJI-0001',
			slug: 'uji-0001-akun-sultan',
			terbit: false,
			status: 'tersedia',
			login: [def.login[0].id],
			atribut: { [def.atribut[0].id]: '1200', [def.atribut[1].id]: 'Asia' }
		});
		expect(await hapusAkun(db, satu)).toEqual({ kode: 'UJI-0001' });
		const dua = await tambahAkun(db, def.id, isian());
		expect((await bacaAkun(db, dua))?.kode).toBe('UJI-0002');
		await db.update(skema.game).set({ nomorTerakhir: 12_344 });
		const banyak = await tambahAkun(db, def.id, isian());
		expect((await bacaAkun(db, banyak))?.kode).toBe('UJI-12345');
	});

	it('mengubah isi dan slug tanpa mengubah kode', async () => {
		const id = await tambahAkun(db, def.id, isian());
		await ubahAkun(db, id, isian({ nama: 'Nama Baru', rankId: '', atribut: {}, login: [] }));
		expect(await bacaAkun(db, id)).toMatchObject({
			kode: 'UJI-0001',
			slug: 'uji-0001-nama-baru',
			rankId: null,
			atribut: {},
			login: []
		});
	});

	it('memperbarui tanggal hanya bila status berganti', async () => {
		const id = await tambahAkun(db, def.id, isian());
		const lama = new Date('2026-01-01T00:00:00Z');
		await db.update(skema.akun).set({ diperbaruiPada: lama });
		await ubahStatus(db, id, 'tersedia');
		await ubahUnggulan(db, id, true);
		expect((await bacaAkun(db, id))?.diperbaruiPada).toEqual(lama);
		expect(await ubahStatus(db, id, 'terjual')).toEqual({ kode: 'UJI-0001' });
		const a = await bacaAkun(db, id);
		expect(a).toMatchObject({ status: 'terjual', unggulan: true });
		expect(a!.diperbaruiPada.getTime()).toBeGreaterThan(lama.getTime());
	});

	it('terbit hanya bila punya foto dan semuanya sudah diperiksa', async () => {
		const id = await tambahAkun(db, def.id, isian());
		expect(await terbitkan(db, id)).toHaveProperty('galat');
		await tambahFoto(id, 'a', true);
		await tambahFoto(id, 'b', false);
		expect(await terbitkan(db, id)).toHaveProperty('galat');
		await db.delete(skema.foto).where(eq(skema.foto.kunciAsli, 'asli-b'));
		expect(await terbitkan(db, id)).toEqual({ kode: 'UJI-0001' });
		await tarik(db, id);
		expect((await bacaAkun(db, id))?.terbit).toBe(false);
	});

	it('mengarsipkan menarik akun; memulihkan mengembalikannya sebagai draf', async () => {
		const id = await tambahAkun(db, def.id, isian());
		await tambahFoto(id, 'a', true);
		await terbitkan(db, id);
		await ubahArsip(db, id, true);
		expect(await bacaAkun(db, id)).toMatchObject({ terbit: false });
		expect(await terbitkan(db, id)).toHaveProperty('galat');
		expect(await daftarAkun(db, { arsip: false, cari: '' })).toHaveLength(0);
		expect(await daftarAkun(db, { arsip: true, cari: '' })).toHaveLength(1);
		await ubahArsip(db, id, false);
		expect(await bacaAkun(db, id)).toMatchObject({ terbit: false, diarsipkanPada: null });
	});

	it('menghapus akun beserta rincian dan fotonya', async () => {
		const id = await tambahAkun(db, def.id, isian());
		await tambahFoto(id, 'a', true);
		await hapusAkun(db, id);
		for (const t of [skema.foto, skema.akunAtribut, skema.akunJenisLogin])
			expect(await db.$count(t)).toBe(0);
		expect(await hapusAkun(db, id)).toHaveProperty('galat');
	});

	it('mencari lewat kode, nama, atau game, tanpa wildcard dari pengguna', async () => {
		await tambahAkun(db, def.id, isian({ nama: 'Diskon 50% off' }));
		await tambahAkun(db, def.id, isian());
		const cari = async (q: string) =>
			(await daftarAkun(db, { arsip: false, cari: q })).map((a) => a.kode);
		expect(await cari('sultan')).toEqual(['UJI-0002']);
		expect(await cari('uji-0001')).toEqual(['UJI-0001']);
		expect(await cari('game uji')).toHaveLength(2);
		expect(await cari('50%')).toEqual(['UJI-0001']);
		expect(await cari('_')).toEqual([]);
	});
});
