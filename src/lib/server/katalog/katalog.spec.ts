import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { eq } from 'drizzle-orm';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { AkunDetail, Ringkasan } from '../../katalog/tipe.ts';
import { buatD1Uji } from '../db/d1-uji.ts';
import * as skema from '../db/skema.ts';
import { definisiGame, tambahAkun, ubahArsip, ubahStatus } from '../kelola/akun.ts';
import { simpanDaftar, tambahGame, ubahGame } from '../kelola/game.ts';
import { adaYangTertinggal, lupakanSebaran, sebarkan, type Sumber } from './sebar.ts';
import { KUNCI_RINGKASAN, KUNCI_TOKO, kunciAkun, susunSnapshot } from './susun.ts';

const db = drizzle(new PGlite({ extensions: { pgcrypto } }), { schema: skema });
let gameId: string;
let nomorFoto = 0;

/** Akun terbit dengan satu foto yang sudah diperiksa. */
async function akunTerbit(nama: string): Promise<string> {
	const [def] = await definisiGame(db, gameId);
	const id = await tambahAkun(db, gameId, {
		nama,
		harga: 100_000,
		rankId: def.rank[0].id,
		keunggulan: ['Unggul'],
		itemLangka: ['Item'],
		catatan: 'Catatan',
		unggulan: false,
		atribut: [{ atributId: def.atribut[0].id, nilai: '1200' }],
		login: [def.login[0].id]
	});
	await tambahFoto(id, true);
	await db.update(skema.akun).set({ terbit: true }).where(eq(skema.akun.id, id));
	return id;
}
async function tambahFoto(akunId: string, diperiksa: boolean, sampul = false) {
	const n = ++nomorFoto;
	await db.insert(skema.foto).values({
		akunId,
		kunciAsli: `RAHASIA-asli-${n}`,
		kunciPublik: `publik-${n}`,
		diperiksaPada: diperiksa ? new Date() : null,
		sampul,
		urutan: n,
		lebar: 1920,
		tinggi: 1080,
		ukuranByte: 10
	});
	return `publik-${n}`;
}
const baca = async () => {
	const s = await susunSnapshot(db);
	return {
		semua: [...s.values()].join('\n'),
		kunci: [...s.keys()],
		ringkasan: JSON.parse(s.get(KUNCI_RINGKASAN)!) as Ringkasan,
		detail: (kode: string) => JSON.parse(s.get(kunciAkun(kode))!) as AkunDetail
	};
};

beforeAll(async () => {
	await migrate(db, { migrationsFolder: './migrasi/neon' });
	await db.insert(skema.pengaturan).values({ id: 1, nomorWa: '6281200000000' });
}, 30_000);
beforeEach(async () => {
	await db.delete(skema.akun);
	await db.delete(skema.game);
	const g = await tambahGame(db, { nama: 'Game Uji', awalanKode: 'UJI' });
	if ('galat' in g) throw new Error(g.galat);
	gameId = g.id;
	await simpanDaftar(db, gameId, 'rank', [
		{ id: '', nama: 'Epic' },
		{ id: '', nama: 'Mythic' }
	]);
	await simpanDaftar(db, gameId, 'atribut', [{ id: '', nama: 'Skin', tipe: 'angka' }]);
	await simpanDaftar(db, gameId, 'login', [{ id: '', nama: 'Google' }]);
});

describe('susunSnapshot', () => {
	it('memuat ringkasan, detail, dan informasi toko', async () => {
		const id = await akunTerbit('Akun Satu');
		const sampul = await tambahFoto(id, true, true);
		const s = await baca();
		expect(s.kunci).toEqual([kunciAkun('UJI-0001'), KUNCI_TOKO, KUNCI_RINGKASAN]);
		expect(s.ringkasan.game).toEqual([
			{ slug: 'game-uji', nama: 'Game Uji', rank: ['Epic', 'Mythic'] }
		]);
		expect(s.ringkasan.akun[0]).toMatchObject({
			kode: 'UJI-0001',
			game: 'game-uji',
			rank: 'Epic',
			sampul: { kunci: sampul }
		});
		expect(s.detail('UJI-0001')).toMatchObject({
			namaGame: 'Game Uji',
			catatan: 'Catatan',
			jenisLogin: ['Google'],
			atribut: [{ label: 'Skin', nilai: '1.200' }],
			foto: [{ kunci: sampul }, {}]
		});
	});

	it('menyebut atribut yang belum diisi, dan membedakan game tanpa rank', async () => {
		await akunTerbit('Akun Satu');
		await simpanDaftar(db, gameId, 'atribut', [
			{ id: (await definisiGame(db, gameId))[0].atribut[0].id, nama: 'Skin', tipe: 'angka' },
			{ id: '', nama: 'Hero', tipe: 'angka' }
		]);
		const s = await baca();
		expect(s.detail('UJI-0001')).toMatchObject({
			rank: 'Epic',
			adaRank: true,
			atribut: [
				{ label: 'Skin', nilai: '1.200' },
				{ label: 'Hero', nilai: null }
			]
		});

		await db.update(skema.akun).set({ rankId: null });
		await simpanDaftar(db, gameId, 'rank', []);
		expect((await baca()).detail('UJI-0001')).toMatchObject({ rank: null, adaRank: false });
	});

	it('tidak memuat draf, arsip, game nonaktif, atau akun tanpa foto yang diperiksa', async () => {
		await akunTerbit('Akun Tampil');
		const draf = await akunTerbit('Akun Draf');
		await db.update(skema.akun).set({ terbit: false }).where(eq(skema.akun.id, draf));
		await ubahArsip(db, await akunTerbit('Akun Arsip'), true);
		const tanpaFoto = await akunTerbit('Akun Tanpa Foto');
		await db
			.update(skema.foto)
			.set({ diperiksaPada: null })
			.where(eq(skema.foto.akunId, tanpaFoto));

		const s = await baca();
		expect(s.ringkasan.akun.map((a) => a.nama)).toEqual(['Akun Tampil']);
		for (const n of ['Akun Draf', 'Akun Arsip', 'Akun Tanpa Foto'])
			expect(s.semua).not.toContain(n);

		await ubahGame(db, gameId, { nama: 'Game Uji', aktif: false });
		const kosong = await baca();
		expect(kosong.ringkasan).toEqual({ versi: 1, game: [], akun: [] });
		expect(kosong.kunci).toEqual([KUNCI_TOKO, KUNCI_RINGKASAN]);
	});

	it('tidak pernah memuat kunci foto asli, foto yang belum diperiksa, atau id database', async () => {
		const id = await akunTerbit('Akun Satu');
		const belum = await tambahFoto(id, false);
		const { semua } = await baca();
		expect(semua).toContain('publik-');
		expect(semua).not.toContain('RAHASIA');
		expect(semua).not.toContain(`"${belum}"`);
		expect(semua).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/);
		expect(semua).not.toMatch(/kunciAsli|diperiksa|areaBlur|terbit|diarsipkan/i);
	});
});

describe('sebarkan', () => {
	function siapkan() {
		const isi = new Map<string, string>();
		const catatan: string[] = [];
		const keadaan: { gagal: (kunci: string) => boolean } = { gagal: () => false };
		const sumber: Sumber = {
			db,
			d1: buatD1Uji(),
			jedaUlangMs: 0,
			kv: {
				put: (k, v) => {
					if (keadaan.gagal(k)) return Promise.reject(new Error('KV gagal'));
					catatan.push(k);
					isi.set(k, v);
					return Promise.resolve();
				},
				delete: (k) => {
					if (keadaan.gagal(k)) return Promise.reject(new Error('KV gagal'));
					catatan.push(`hapus ${k}`);
					isi.delete(k);
					return Promise.resolve();
				}
			}
		};
		const sama = async () => expect(isi).toEqual(new Map(await susunSnapshot(db)));
		return { sumber, isi, catatan, keadaan, sama };
	}

	it('menandai setiap jenis perubahan data sebagai tertinggal', async () => {
		const { sumber } = siapkan();
		const id = await akunTerbit('Akun Satu');
		const [def] = await definisiGame(db, gameId);
		const perubahan: [string, () => Promise<unknown>][] = [
			['akun', () => ubahStatus(db, id, 'dipesan')],
			['foto', () => db.update(skema.foto).set({ teksAlt: 'x' })],
			['atribut akun', () => db.update(skema.akunAtribut).set({ nilai: '5' })],
			['login akun', () => db.delete(skema.akunJenisLogin)],
			['game', () => ubahGame(db, gameId, { nama: 'Ganti', aktif: true })],
			['rank', () => db.update(skema.gameRank).set({ urutan: 9 })],
			['atribut', () => db.update(skema.gameAtribut).set({ label: 'Kulit' })],
			[
				'login',
				() => simpanDaftar(db, gameId, 'login', [{ id: def.login[0].id, nama: 'Google Play' }])
			],
			['pengaturan', () => db.update(skema.pengaturan).set({ garansi: 'Baru' })]
		];
		for (const [nama, ubah] of perubahan) {
			await sebarkan(sumber);
			expect(await adaYangTertinggal(sumber), `sebelum ${nama}`).toBe(false);
			await ubah();
			expect(await adaYangTertinggal(sumber), nama).toBe(true);
		}
	});

	it('hanya menulis yang berubah, dengan ringkasan paling akhir', async () => {
		const { sumber, catatan, sama } = siapkan();
		const id = await akunTerbit('Akun Satu');
		await akunTerbit('Akun Dua');
		await sebarkan(sumber);
		expect(catatan).toHaveLength(4);
		await sama();

		catatan.length = 0;
		await sebarkan(sumber);
		expect(catatan).toEqual([]);

		await ubahStatus(db, id, 'terjual');
		await sebarkan(sumber);
		expect(catatan).toEqual([kunciAkun('UJI-0001'), KUNCI_RINGKASAN]);

		catatan.length = 0;
		await ubahArsip(db, id, true);
		await sebarkan(sumber);
		expect(catatan).toEqual([KUNCI_RINGKASAN, `hapus ${kunciAkun('UJI-0001')}`]);
		await sama();
	});

	it('menulis ulang semuanya setelah sebarannya dilupakan', async () => {
		const { sumber, catatan, isi, sama } = siapkan();
		await akunTerbit('Akun Satu');
		await sebarkan(sumber);
		isi.clear();
		catatan.length = 0;
		await lupakanSebaran(sumber.d1);
		expect(await adaYangTertinggal(sumber)).toBe(true);
		await sebarkan(sumber);
		expect(catatan).toHaveLength(3);
		await sama();
	});

	it('mencoba ulang gangguan sesaat', async () => {
		const { sumber, keadaan, sama } = siapkan();
		await akunTerbit('Akun Satu');
		let sisa = 2;
		keadaan.gagal = (k) => k === KUNCI_RINGKASAN && sisa-- > 0;
		await sebarkan(sumber);
		expect(await adaYangTertinggal(sumber)).toBe(false);
		await sama();
	});

	it('tetap tertinggal bila KV gagal, dan pulih saat dicoba lagi', async () => {
		const { sumber, isi, keadaan, sama } = siapkan();
		const id = await akunTerbit('Akun Satu');
		await sebarkan(sumber);
		const semula = isi.get(kunciAkun('UJI-0001'));

		// Detail sudah tertulis, ringkasannya gagal, lalu admin mengembalikan data seperti semula.
		keadaan.gagal = (k) => k === KUNCI_RINGKASAN;
		const [lama] = await db.select().from(skema.akun).where(eq(skema.akun.id, id));
		await ubahStatus(db, id, 'terjual');
		await expect(sebarkan(sumber)).rejects.toThrow('KV gagal');
		expect(await adaYangTertinggal(sumber)).toBe(true);
		expect(isi.get(kunciAkun('UJI-0001'))).not.toBe(semula);

		keadaan.gagal = () => false;
		await db
			.update(skema.akun)
			.set({ status: lama.status, diperbaruiPada: lama.diperbaruiPada })
			.where(eq(skema.akun.id, id));
		await sebarkan(sumber);
		expect(isi.get(kunciAkun('UJI-0001'))).toBe(semula);
		expect(await adaYangTertinggal(sumber)).toBe(false);
		await sama();
	});

	it('menyusul perubahan yang masuk saat sedang menulis', async () => {
		const { sumber, sama } = siapkan();
		const id = await akunTerbit('Akun Satu');
		const tulis = sumber.kv.put.bind(sumber.kv);
		let sekali = true;
		sumber.kv.put = async (k, v) => {
			if (sekali && k === KUNCI_RINGKASAN) {
				sekali = false;
				await ubahStatus(db, id, 'terjual');
			}
			await tulis(k, v);
		};
		await sebarkan(sumber);
		expect(await adaYangTertinggal(sumber)).toBe(false);
		await sama();
	});
});
