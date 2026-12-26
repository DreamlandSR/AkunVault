import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { MAKS_BYTE_ASLI, MAKS_FOTO } from '../../foto/batas.ts';
import type { AreaBlur } from '../../foto/tutup.ts';
import { buatJpeg, buatWebp } from '../../foto/webp-uji.ts';
import * as skema from '../db/skema.ts';
import { tambahAkun } from './akun.ts';
import {
	daftarFoto,
	type Gudang,
	hapusAkunLengkap,
	hapusFoto,
	kunciFotoAsli,
	kunciFotoPublik,
	jadikanSampul,
	simpanPublik,
	unggahFoto,
	urutkanFoto
} from './foto.ts';
import { tambahGame } from './game.ts';

const db = drizzle(new PGlite({ extensions: { pgcrypto } }), { schema: skema });
const isi = buatWebp(1920, 1080);
let akunId: string;
let lainId: string;
let gudang: Gudang;
let asli: Map<string, Uint8Array>;
let publik: Set<string>;
let mati: boolean;

beforeAll(() => migrate(db, { migrationsFolder: './migrasi/neon' }), 30_000);
beforeEach(async () => {
	await db.delete(skema.akun);
	await db.delete(skema.game);
	const g = await tambahGame(db, { nama: 'Game Uji', awalanKode: 'UJI' });
	if ('galat' in g) throw new Error(g.galat);
	const akun = {
		nama: 'Akun',
		harga: 1,
		rankId: null,
		keunggulan: [],
		itemLangka: [],
		catatan: '',
		unggulan: false,
		atribut: [],
		login: []
	};
	akunId = await tambahAkun(db, g.id, akun);
	lainId = await tambahAkun(db, g.id, akun);
	asli = new Map();
	publik = new Set();
	mati = false;
	const jalan = (kerja: () => void) => {
		if (mati) return Promise.reject(new Error('gudang mati'));
		kerja();
		return Promise.resolve();
	};
	gudang = {
		db,
		berkas: {
			simpan: (k, b) => jalan(() => asli.set(k, b)),
			hapus: (k) => jalan(() => asli.delete(k)),
			baca: (k) => Promise.resolve(asli.has(k) ? new Blob([isi]).stream() : null)
		},
		kv: {
			put: (k) => jalan(() => publik.add(k)),
			delete: (k) => jalan(() => publik.delete(k))
		}
	};
});

const unggah = async (akun = akunId, id = crypto.randomUUID()) => {
	expect(await unggahFoto(gudang, akun, id, isi)).toEqual({ sukses: true });
	return id;
};
const periksa = async (id: string) => {
	for (const k of kunciFotoPublik(id)) publik.add(k);
	await db
		.update(skema.foto)
		.set({ kunciPublik: id, diperiksaPada: new Date() })
		.where(eq(skema.foto.id, id));
};
const versi = async () => (await db.select().from(skema.versiData))[0].versi;
const terbit = async () =>
	(await db.select().from(skema.akun).where(eq(skema.akun.id, akunId)))[0].terbit;

describe('unggahFoto', () => {
	it('menyimpan berkas dan barisnya sesuai urutan unggah', async () => {
		const id = [await unggah(), await unggah(), await unggah()];
		const daftar = await daftarFoto(db, akunId);
		expect(daftar.map((f) => f.id)).toEqual(id);
		expect(daftar[0]).toEqual({
			id: id[0],
			lebar: 1920,
			tinggi: 1080,
			diperiksaPada: null,
			sampul: false,
			kunciPublik: null
		});
		expect(asli.size).toBe(3);
	});

	it('tidak menggandakan foto bila unggahan yang sama diulang', async () => {
		const id = await unggah();
		await unggah(akunId, id);
		expect(await daftarFoto(db, akunId)).toHaveLength(1);
		expect(await unggahFoto(gudang, lainId, id, isi)).toMatchObject({ kode: 409 });
	});

	it('menolak isi yang tidak sah tanpa menyimpan apa pun', async () => {
		const coba = (b: Uint8Array<ArrayBuffer>, akun = akunId) =>
			unggahFoto(gudang, akun, crypto.randomUUID(), b);
		expect(await coba(new Uint8Array([1, 2, 3]))).toMatchObject({ kode: 400 });
		expect(await coba(buatWebp(10, 10, [['EXIF', [1, 2]]]))).toMatchObject({ kode: 400 });
		expect(await coba(buatWebp(2561, 10))).toMatchObject({ kode: 400 });
		expect(await coba(new Uint8Array(MAKS_BYTE_ASLI + 1))).toMatchObject({ kode: 413 });
		expect(await coba(isi, crypto.randomUUID())).toMatchObject({ kode: 404 });
		expect(asli.size).toBe(0);
	});

	it('membatasi jumlah foto per akun', async () => {
		for (let i = 0; i < MAKS_FOTO; i++) await unggah();
		expect(await unggahFoto(gudang, akunId, crypto.randomUUID(), isi)).toMatchObject({ kode: 409 });
		expect(asli.size).toBe(MAKS_FOTO);
	});

	it('tidak meninggalkan baris bila penyimpanan gagal', async () => {
		mati = true;
		await expect(unggahFoto(gudang, akunId, crypto.randomUUID(), isi)).rejects.toThrow();
		expect(await daftarFoto(db, akunId)).toEqual([]);
	});

	it('membuang berkasnya bila akun terhapus saat foto sedang dikirim', async () => {
		const simpan = gudang.berkas.simpan.bind(gudang.berkas);
		gudang.berkas.simpan = async (k, b) => {
			await simpan(k, b);
			await db.delete(skema.akun).where(eq(skema.akun.id, akunId));
		};
		await expect(unggahFoto(gudang, akunId, crypto.randomUUID(), isi)).rejects.toThrow();
		expect(asli.size).toBe(0);
	});

	it('tidak memicu penyusunan snapshot sebelum fotonya diperiksa', async () => {
		const semula = await versi();
		const id = await unggah();
		expect(await versi()).toBe(semula);
		await periksa(id);
		expect(await versi()).toBeGreaterThan(semula);
	});
});

it('foto asli hanya terbaca lewat akun pemiliknya', async () => {
	const id = await unggah();
	expect(await kunciFotoAsli(db, akunId, id)).toBe(`asli/${akunId}/${id}.webp`);
	expect(await kunciFotoAsli(db, lainId, id)).toBeNull();
});

describe('menghapus', () => {
	it('menghapus foto asli, semua versi publik, dan barisnya', async () => {
		const [a, b] = [await unggah(), await unggah()];
		await periksa(a);
		await periksa(b);
		expect(await hapusFoto(gudang, akunId, a)).toBe(false);
		expect([...asli.keys()]).toEqual([`asli/${akunId}/${b}.webp`]);
		expect([...publik]).toEqual(kunciFotoPublik(b));
		expect((await daftarFoto(db, akunId)).map((f) => f.id)).toEqual([b]);
	});

	it('tidak menghapus foto milik akun lain', async () => {
		const id = await unggah(lainId);
		await hapusFoto(gudang, akunId, id);
		expect(asli.size).toBe(1);
		expect(await daftarFoto(db, lainId)).toHaveLength(1);
	});

	it('menarik akun yang kehilangan foto terakhir yang sudah diperiksa', async () => {
		const [a, b] = [await unggah(), await unggah()];
		await periksa(a);
		await periksa(b);
		await db.update(skema.akun).set({ terbit: true }).where(eq(skema.akun.id, akunId));
		expect(await hapusFoto(gudang, akunId, a)).toBe(false);
		expect(await terbit()).toBe(true);
		expect(await hapusFoto(gudang, akunId, b)).toBe(true);
		expect(await terbit()).toBe(false);
	});

	it('menghapus akun beserta semua berkasnya, dan bisa diulang bila penyimpanan gagal', async () => {
		await periksa(await unggah());
		await unggah();
		const lain = await unggah(lainId);
		mati = true;
		await expect(hapusAkunLengkap(gudang, akunId)).rejects.toThrow('gudang mati');
		expect(await daftarFoto(db, akunId)).toHaveLength(2);
		mati = false;
		await hapusAkunLengkap(gudang, akunId);
		expect([...asli.keys()]).toEqual([`asli/${lainId}/${lain}.webp`]);
		expect(publik.size).toBe(0);
		expect(await db.$count(skema.akun, eq(skema.akun.id, akunId))).toBe(0);
	});
});

describe('simpanPublik', () => {
	const area: AreaBlur[] = [{ x: 0.1, y: 0.2, lebar: 0.3, tinggi: 0.1, jenis: 'solid' }];
	const versi = () => ({
		480: buatWebp(480, 270),
		960: buatWebp(960, 540),
		1920: buatWebp(1920, 1080),
		og: buatJpeg(1200, 630)
	});
	const simpan = (id: string, ubah: Partial<Parameters<typeof simpanPublik>[3]> = {}) =>
		simpanPublik(gudang, akunId, id, { area, teksAlt: ' Daftar skin ', versi: versi(), ...ubah });
	const baris = async (id: string) =>
		(await db.select().from(skema.foto).where(eq(skema.foto.id, id)))[0];

	it('menyimpan semua versi dan menandai foto sudah diperiksa', async () => {
		const id = await unggah();
		expect(await simpan(id)).toEqual({ sukses: true });
		const f = await baris(id);
		expect(f.kunciPublik).toMatch(/^[0-9a-f]{32}$/);
		expect(f).toMatchObject({ areaBlur: area, teksAlt: 'Daftar skin' });
		expect(f.diperiksaPada).toBeInstanceOf(Date);
		expect(f.ukuranPublikByte).toBe(Object.values(versi()).reduce((n, b) => n + b.length, 0));
		expect([...publik].sort()).toEqual(kunciFotoPublik(f.kunciPublik!).sort());
	});

	it('mengubah blur menghapus versi lama dan memakai kunci baru', async () => {
		const id = await unggah();
		await simpan(id);
		const lama = (await baris(id)).kunciPublik!;
		await simpan(id, { area: [] });
		const baru = (await baris(id)).kunciPublik!;
		expect(baru).not.toBe(lama);
		expect([...publik].sort()).toEqual(kunciFotoPublik(baru).sort());
	});

	it('tetap mencatat versi lama bila penghapusannya gagal, supaya bisa diulang', async () => {
		const id = await unggah();
		await simpan(id);
		const lama = (await baris(id)).kunciPublik!;
		const hapus = gudang.kv.delete.bind(gudang.kv);
		gudang.kv.delete = () => Promise.reject(new Error('KV mati'));
		await expect(simpan(id, { area: [] })).rejects.toThrow('KV mati');
		expect((await baris(id)).kunciPublik).toBe(lama);
		gudang.kv.delete = hapus;
		await simpan(id, { area: [] });
		expect(kunciFotoPublik(lama).some((k) => publik.has(k))).toBe(false);
	});

	it('tidak menimpa hasil dari tab lain', async () => {
		const id = await unggah();
		const tulis = gudang.kv.put.bind(gudang.kv);
		let sekali = true;
		gudang.kv.put = async (k, b) => {
			await tulis(k, b);
			if (!sekali) return;
			sekali = false;
			await simpan(id, { teksAlt: 'tab lain' });
		};
		expect(await simpan(id)).toMatchObject({ kode: 409 });
		const f = await baris(id);
		expect(f.teksAlt).toBe('tab lain');
		expect([...publik].sort()).toEqual(kunciFotoPublik(f.kunciPublik!).sort());
	});

	it('menolak kiriman yang tidak sah tanpa menyimpan apa pun', async () => {
		const id = await unggah();
		const buruk: Partial<Parameters<typeof simpanPublik>[3]>[] = [
			{ area: 'x' },
			{ area: [{ ...area[0], x: 0.9 }] },
			{ area: [{ ...area[0], x: -0.1 }] },
			{ area: Array(51).fill(area[0]) },
			{ teksAlt: 'hubungi saya@contoh.com' },
			{ versi: { ...versi(), 480: buatWebp(481, 270) } },
			{ versi: { ...versi(), 960: buatWebp(960, 540, [['EXIF', [1, 2]]]) } },
			{ versi: { ...versi(), og: buatJpeg(1200, 630, 0xe1) } },
			{ versi: { ...versi(), og: buatJpeg(600, 315) } },
			{ versi: { ...versi(), og: buatWebp(1200, 630) } }
		];
		for (const b of buruk) expect(await simpan(id, b)).toMatchObject({ kode: 400 });
		expect(
			await simpan(id, { versi: { ...versi(), 480: new Uint8Array(41 * 1024) } })
		).toMatchObject({ kode: 413 });
		expect(
			await simpanPublik(gudang, lainId, id, { area, teksAlt: '', versi: versi() })
		).toMatchObject({ kode: 404 });
		expect(publik.size).toBe(0);
		expect((await baris(id)).diperiksaPada).toBeNull();
	});
});

describe('urutan dan sampul', () => {
	const urutan = async () => (await daftarFoto(db, akunId)).map((f) => f.id);

	it('menyimpan urutan baru; foto yang tidak disebut tetap di belakang', async () => {
		const [a, b, c] = [await unggah(), await unggah(), await unggah()];
		await urutkanFoto(db, akunId, [c, a, b]);
		expect(await urutan()).toEqual([c, a, b]);
		const d = await unggah();
		await urutkanFoto(db, akunId, [b, c, a]);
		expect(await urutan()).toEqual([b, c, a, d]);
	});

	it('tidak menyentuh akun lain', async () => {
		const x = await unggah(lainId);
		await unggah();
		await urutkanFoto(db, akunId, [x]);
		await jadikanSampul(db, akunId, x);
		const [f] = await daftarFoto(db, lainId);
		expect(f.sampul).toBe(false);
	});

	it('hanya punya satu sampul', async () => {
		const [a, b] = [await unggah(), await unggah()];
		await jadikanSampul(db, akunId, a);
		await jadikanSampul(db, akunId, b);
		expect((await daftarFoto(db, akunId)).filter((f) => f.sampul).map((f) => f.id)).toEqual([b]);
	});
});
