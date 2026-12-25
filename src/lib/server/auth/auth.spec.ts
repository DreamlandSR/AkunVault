import { globSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import * as skema from '../db/skema.ts';
import { cocokkanPassword, simpanAdmin } from './password.ts';
import {
	BATAS_PER_IP,
	BATAS_TOTAL,
	catatPercobaan,
	type D1Kecil,
	hapusPercobaan,
	JEDA_DETIK,
	kelompokIp,
	pengenalIp
} from './pembatas.ts';
import { bagianAdmin } from './penjaga.ts';
import { bacaSesi, buatSesi, hapusSesi, UMUR_SESI_DETIK } from './sesi.ts';

const RAHASIA = 'rahasia-khusus-test-bukan-asli-123456';
const SANDI = 'kata sandi contoh 1';
const db = drizzle(new PGlite({ extensions: { pgcrypto } }), { schema: skema });

beforeAll(async () => {
	await migrate(db, { migrationsFolder: './migrasi/neon' });
}, 30_000);
beforeEach(async () => {
	await db.delete(skema.admin);
});

// bcrypt sengaja lambat, jadi batas waktunya dilonggarkan untuk komputer yang sedang sibuk.
describe('password admin', { timeout: 30_000 }, () => {
	it('hanya cocok dengan nama, password, dan rahasia yang benar', async () => {
		await simpanAdmin(db, RAHASIA, ' Pemilik ', SANDI);
		expect(await cocokkanPassword(db, RAHASIA, 'PEMILIK', SANDI)).toMatch(/^[0-9a-f-]{36}$/);
		expect(await cocokkanPassword(db, RAHASIA, 'pemilik', SANDI + 'x')).toBeNull();
		expect(await cocokkanPassword(db, RAHASIA + 'x', 'pemilik', SANDI)).toBeNull();
		expect(await cocokkanPassword(db, RAHASIA, 'orang-lain', SANDI)).toBeNull();
	});

	it('menyimpan bcrypt, bukan password asli', async () => {
		await simpanAdmin(db, RAHASIA, 'pemilik', SANDI);
		const [a] = await db.select().from(skema.admin);
		expect(a.hashPassword).toMatch(/^\$2a\$12\$.{53}$/);
	});

	it('mengganti password tanpa menambah admin dan mengakhiri semua sesi', async () => {
		await simpanAdmin(db, RAHASIA, 'pemilik', SANDI);
		const id = await cocokkanPassword(db, RAHASIA, 'pemilik', SANDI);
		const token = await buatSesi(db, id!);
		expect(await simpanAdmin(db, RAHASIA, 'baru', 'password lain 22')).toBe('diganti');
		expect(await db.$count(skema.admin)).toBe(1);
		expect(await bacaSesi(db, token)).toBeNull();
		expect(await cocokkanPassword(db, RAHASIA, 'pemilik', SANDI)).toBeNull();
	});
});

describe('sesi', { timeout: 30_000 }, () => {
	const mulai = new Date('2026-12-25T00:00:00Z');
	const setelah = (detik: number) => new Date(mulai.getTime() + detik * 1000);
	let token: string;

	beforeEach(async () => {
		await simpanAdmin(db, RAHASIA, 'pemilik', SANDI);
		token = await buatSesi(db, (await cocokkanPassword(db, RAHASIA, 'pemilik', SANDI))!, mulai);
	});

	it('berlaku tepat 12 jam', async () => {
		expect((await bacaSesi(db, token, setelah(UMUR_SESI_DETIK - 1)))?.namaPengguna).toBe('pemilik');
		expect(await bacaSesi(db, token, setelah(UMUR_SESI_DETIK))).toBeNull();
	});

	it('tidak menyimpan token asli dan menolak token palsu', async () => {
		const [s] = await db.select().from(skema.sesi);
		expect(s.hashToken).not.toBe(token);
		expect(await bacaSesi(db, s.hashToken, mulai)).toBeNull();
		expect(await bacaSesi(db, 'f'.repeat(64), mulai)).toBeNull();
		expect(await bacaSesi(db, undefined, mulai)).toBeNull();
	});

	it('langsung mati setelah keluar', async () => {
		await hapusSesi(db, token);
		expect(await bacaSesi(db, token, mulai)).toBeNull();
	});
});

/** Tiruan D1 di atas SQLite sungguhan. */
function d1Uji(): D1Kecil {
	const sqlite = new DatabaseSync(':memory:');
	sqlite.exec(readFileSync('./migrasi/d1/0001_awal.sql', 'utf8'));
	const siap = (sql: string, nilai: (string | number)[] = []) => {
		// D1 mengikat parameter bernomor secara berurutan.
		const isi = Object.fromEntries(nilai.map((n, i) => [`?${i + 1}`, n]));
		return {
			bind: (...n: (string | number)[]) => siap(sql, n),
			first: () => Promise.resolve(sqlite.prepare(sql).get(isi) ?? null),
			run: () => Promise.resolve(sqlite.prepare(sql).run(isi))
		};
	};
	return {
		prepare: (sql: string) => siap(sql),
		batch: (daftar: { run: () => Promise<unknown> }[]) => Promise.all(daftar.map((p) => p.run()))
	} as unknown as D1Kecil;
}

describe('pembatas login', () => {
	const kini = 1_800_000_000;
	const coba = async (d1: D1Kecil, siapa: string, kali: number, waktu = kini) => {
		let tunggu = 0;
		for (let i = 0; i < kali; i++) tunggu = await catatPercobaan(d1, siapa, waktu);
		return tunggu;
	};

	it('menahan percobaan keenam selama 15 menit sejak percobaan kelima', async () => {
		const d1 = d1Uji();
		expect(await coba(d1, 'a', BATAS_PER_IP - 1)).toBe(0);
		expect(await catatPercobaan(d1, 'a', kini + 600)).toBe(0);
		expect(await catatPercobaan(d1, 'a', kini + 601)).toBe(JEDA_DETIK - 1);
		expect(await catatPercobaan(d1, 'a', kini + 600 + JEDA_DETIK - 1)).toBe(1);
		expect(await catatPercobaan(d1, 'a', kini + 600 + JEDA_DETIK)).toBe(0);
		expect(await catatPercobaan(d1, 'b', kini + 601)).toBe(0);
	});

	it('menghapus hitungan setelah berhasil masuk', async () => {
		const d1 = d1Uji();
		await coba(d1, 'a', BATAS_PER_IP);
		await hapusPercobaan(d1, 'a', kini);
		expect(await coba(d1, 'a', BATAS_PER_IP)).toBe(0);
	});

	it('membatasi serangan dari banyak IP', async () => {
		const d1 = d1Uji();
		for (let i = 0; i < BATAS_TOTAL; i++) expect(await catatPercobaan(d1, `ip${i}`, kini)).toBe(0);
		expect(await catatPercobaan(d1, 'ip-lain', kini)).toBe(JEDA_DETIK);
	});

	it('satu IP yang diblokir tidak bisa mengunci semua orang', async () => {
		const d1 = d1Uji();
		await coba(d1, 'penyerang', BATAS_TOTAL * 3);
		expect(await catatPercobaan(d1, 'pemilik', kini)).toBe(0);
	});

	it('menyamakan alamat IPv6 dalam satu blok /64 dan menyamarkan IP', async () => {
		expect(kelompokIp('2001:db8:0:1::5')).toBe(kelompokIp('2001:0db8:0000:0001:ffff::9'));
		expect(kelompokIp('2001:db8:0:2::5')).not.toBe(kelompokIp('2001:db8:0:1::5'));
		expect(kelompokIp('203.0.113.7')).toBe('203.0.113.7');
		expect(await pengenalIp(RAHASIA, '203.0.113.7')).toMatch(/^[0-9a-f]{64}$/);
	});
});

describe('penjaga route', () => {
	it('mengunci setiap berkas route di /admin kecuali login', () => {
		const id = globSync('src/routes/**/+{page,server,page.server,layout.server}*').map(
			(f) => '/' + f.replaceAll('\\', '/').split('/').slice(2, -1).join('/')
		);
		const admin = id.filter((r) => r.replace(/\/\([^)]+\)/g, '').startsWith('/admin'));
		expect(admin.length).toBeGreaterThan(0);
		for (const r of admin) {
			expect(bagianAdmin(r), r).toBe(r.endsWith('/login') ? 'login' : 'terkunci');
		}
	});

	it('tidak tertipu grup route dan tidak mengunci halaman publik', () => {
		expect(bagianAdmin('/(kelola)/admin/akun/[id]')).toBe('terkunci');
		expect(bagianAdmin('/admin/login/lain')).toBe('terkunci');
		expect(bagianAdmin('/administrasi')).toBe('bukan');
		expect(bagianAdmin('/')).toBe('bukan');
		expect(bagianAdmin(null)).toBe('bukan');
	});
});
