import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { expect, it } from 'vitest';
import { isiDataAwal } from '../db/data-awal.ts';
import * as skema from '../db/skema.ts';
import { susunSnapshot } from '../katalog/susun.ts';
import { definisiGame, tambahAkun } from './akun.ts';
import { ambilData, pulihkanData, type Cadangan } from './cadangan.ts';

async function buatDb() {
	const db = drizzle(new PGlite({ extensions: { pgcrypto } }), { schema: skema });
	await migrate(db, { migrationsFolder: './migrasi/neon' });
	await isiDataAwal(db);
	return db;
}

it('hasil pemulihan sama persis, dan akun berikutnya memakai nomor baru', async () => {
	const [asal, tujuan] = await Promise.all([buatDb(), buatDb()]);
	const [def] = await definisiGame(asal, (await asal.select().from(skema.game))[0].id);
	const isi = {
		nama: `Akun 'kutip' "ganda" \\ é 🎮`,
		harga: 1_250_000,
		rankId: def.rank[0]?.id ?? null,
		keunggulan: ['Satu, dua', '{tiga}'],
		itemLangka: [],
		catatan: 'Baris satu\nBaris dua',
		unggulan: true,
		atribut: [{ atributId: def.atribut[0].id, nilai: '10' }],
		login: def.login.slice(0, 1).map((l) => l.id)
	};
	const akunId = await tambahAkun(asal, def.id, isi);
	await asal.insert(skema.foto).values({
		akunId,
		kunciAsli: 'asli/x',
		kunciPublik: 'a'.repeat(32),
		diperiksaPada: new Date(),
		areaBlur: [{ x: 0.1, y: 1 / 3, lebar: 0.2, tinggi: 0.1, jenis: 'solid' }],
		lebar: 10,
		tinggi: 10,
		ukuranByte: 5
	});
	await asal.update(skema.akun).set({ terbit: true });
	await asal.update(skema.pengaturan).set({ nomorWa: '6280000000000', garansi: 'Garansi' });
	await asal.insert(skema.admin).values({ namaPengguna: 'admin', hashPassword: 'RAHASIA-HASH' });

	const c = await ambilData(asal, new Date());
	const berkas = JSON.stringify(c);
	expect(berkas).not.toContain('RAHASIA-HASH');
	await pulihkanData(tujuan, JSON.parse(berkas) as Cadangan);

	expect((await ambilData(tujuan, new Date())).tabel).toEqual(c.tabel);
	expect(await susunSnapshot(tujuan)).toEqual(await susunSnapshot(asal));
	await tambahAkun(tujuan, def.id, isi);
	const kode = (await tujuan.select({ kode: skema.akun.kode }).from(skema.akun)).map((a) => a.kode);
	expect(new Set(kode).size).toBe(2);

	await expect(pulihkanData(tujuan, c)).rejects.toThrow('sudah berisi akun');
	await expect(pulihkanData(tujuan, { ...c, tabel: {} } as unknown as Cadangan)).rejects.toThrow(
		'tidak lengkap'
	);
}, 60_000);
