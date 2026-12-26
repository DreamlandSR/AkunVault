import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { beforeAll, expect, it } from 'vitest';
import * as skema from '../db/skema.ts';
import { tambahAkun } from './akun.ts';
import { tambahGame } from './game.ts';
import { bacaKapasitas } from './kapasitas.ts';

const db = drizzle(new PGlite({ extensions: { pgcrypto } }), { schema: skema });
beforeAll(() => migrate(db, { migrationsFolder: './migrasi/neon' }), 30_000);

it('menjumlah foto dan memberi peringatan mulai 80%', async () => {
	const kosong = await bacaKapasitas(db);
	expect(kosong.map((k) => [k.nama, k.menipis])).toEqual([
		['Foto untuk pembeli', false],
		['Foto asli', false],
		['Database', false]
	]);
	expect(kosong.map((k) => k.terpakai).slice(0, 2)).toEqual([0, 0]);
	expect(kosong[2].terpakai).toBeGreaterThan(0);

	const g = await tambahGame(db, { nama: 'Uji', awalanKode: 'UJI' });
	if ('galat' in g) throw new Error(g.galat);
	const akunId = await tambahAkun(db, g.id, {
		nama: 'Akun',
		harga: 1,
		rankId: null,
		keunggulan: [],
		itemLangka: [],
		catatan: '',
		unggulan: false,
		atribut: [],
		login: []
	});
	const tambah = (n: number, kunciPublik: string | null, ukuranPublikByte: number | null) =>
		db.insert(skema.foto).values({
			akunId,
			kunciAsli: `a${n}`,
			kunciPublik,
			ukuranPublikByte,
			lebar: 1,
			tinggi: 1,
			ukuranByte: 1_000_000_000
		});
	await tambah(1, 'p1', 799_000_000);
	await tambah(2, null, null);
	expect((await bacaKapasitas(db))[0]).toMatchObject({ terpakai: 799_000_000, menipis: false });
	// Foto lama tanpa catatan ukuran dihitung 500 KB; keduanya bersama belum mencapai batas.
	await tambah(3, 'p3', null);
	expect((await bacaKapasitas(db))[0]).toMatchObject({ terpakai: 799_512_000, menipis: false });
	await tambah(4, 'p4', 488_000);
	const penuh = await bacaKapasitas(db);
	expect(penuh[0]).toMatchObject({ terpakai: 800_000_000, menipis: true });
	expect(penuh[1]).toMatchObject({ terpakai: 4_000_000_000, menipis: true });
});
