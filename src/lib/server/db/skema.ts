import type { AreaBlur } from '../../foto/tutup.ts';
import { sql } from 'drizzle-orm';
import {
	boolean,
	check,
	foreignKey,
	index,
	integer,
	jsonb,
	pgEnum,
	pgTable,
	primaryKey,
	text,
	timestamp,
	unique,
	uniqueIndex,
	uuid
} from 'drizzle-orm/pg-core';
import { DAFTAR_STATUS } from '../../katalog/tipe.ts';

const waktu = (nama: string) => timestamp(nama, { withTimezone: true });
const id = () => uuid('id').primaryKey().defaultRandom();

export const statusAkun = pgEnum('status_akun', DAFTAR_STATUS);
export const tipeAtribut = pgEnum('tipe_atribut', ['teks', 'angka']);

// ---------- Admin ----------
export const admin = pgTable('admin', {
	id: id(),
	namaPengguna: text('nama_pengguna').notNull().unique(),
	hashPassword: text('hash_password').notNull(),
	dibuatPada: waktu('dibuat_pada').notNull().defaultNow()
});

export const sesi = pgTable(
	'sesi',
	{
		hashToken: text('hash_token').primaryKey(),
		adminId: uuid('admin_id')
			.notNull()
			.references(() => admin.id, { onDelete: 'cascade' }),
		kedaluwarsaPada: waktu('kedaluwarsa_pada').notNull()
	},
	(t) => [index('sesi_kedaluwarsa_idx').on(t.kedaluwarsaPada)]
);

// ---------- Game ----------
export const game = pgTable(
	'game',
	{
		id: id(),
		nama: text('nama').notNull(),
		slug: text('slug').notNull().unique(),
		awalanKode: text('awalan_kode').notNull().unique(),
		nomorTerakhir: integer('nomor_terakhir').notNull().default(0),
		aktif: boolean('aktif').notNull().default(true),
		urutan: integer('urutan').notNull().default(0)
	},
	(t) => [
		check('game_slug_sah', sql`${t.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
		check('game_awalan_sah', sql`${t.awalanKode} ~ '^[A-Z]{2,6}$'`),
		check('game_nomor_sah', sql`${t.nomorTerakhir} >= 0`)
	]
);

export const gameRank = pgTable(
	'game_rank',
	{
		id: id(),
		gameId: uuid('game_id')
			.notNull()
			.references(() => game.id, { onDelete: 'cascade' }),
		nama: text('nama').notNull(),
		urutan: integer('urutan').notNull().default(0)
	},
	(t) => [
		unique('game_rank_nama_unik').on(t.gameId, t.nama),
		// Sasaran kunci asing gabungan dari tabel akun.
		unique('game_rank_game_id_unik').on(t.gameId, t.id)
	]
);

export const gameAtribut = pgTable(
	'game_atribut',
	{
		id: id(),
		gameId: uuid('game_id')
			.notNull()
			.references(() => game.id, { onDelete: 'cascade' }),
		label: text('label').notNull(),
		tipe: tipeAtribut('tipe').notNull(),
		urutan: integer('urutan').notNull().default(0)
	},
	(t) => [unique('game_atribut_label_unik').on(t.gameId, t.label)]
);

/** Hanya nama metodenya, mis. "Google". Bukan alamat email atau password. */
export const gameJenisLogin = pgTable(
	'game_jenis_login',
	{
		id: id(),
		gameId: uuid('game_id')
			.notNull()
			.references(() => game.id, { onDelete: 'cascade' }),
		nama: text('nama').notNull()
	},
	(t) => [unique('game_jenis_login_nama_unik').on(t.gameId, t.nama)]
);

// ---------- Akun ----------
export const akun = pgTable(
	'akun',
	{
		id: id(),
		kode: text('kode').notNull().unique(),
		slug: text('slug').notNull(),
		gameId: uuid('game_id')
			.notNull()
			.references(() => game.id, { onDelete: 'restrict' }),
		rankId: uuid('rank_id'),
		nama: text('nama').notNull(),
		harga: integer('harga').notNull(),
		status: statusAkun('status').notNull().default('tersedia'),
		terbit: boolean('terbit').notNull().default(false),
		diarsipkanPada: waktu('diarsipkan_pada'),
		unggulan: boolean('unggulan').notNull().default(false),
		keunggulan: text('keunggulan').array().notNull().default([]),
		itemLangka: text('item_langka').array().notNull().default([]),
		catatan: text('catatan').notNull().default(''),
		dibuatPada: waktu('dibuat_pada').notNull().defaultNow(),
		diperbaruiPada: waktu('diperbarui_pada').notNull().defaultNow()
	},
	(t) => [
		// Rank harus milik game yang sama dengan akunnya.
		foreignKey({
			name: 'akun_rank_segame_fk',
			columns: [t.gameId, t.rankId],
			foreignColumns: [gameRank.gameId, gameRank.id]
		}),
		check('akun_harga_positif', sql`${t.harga} > 0`),
		check('akun_kode_sah', sql`${t.kode} ~ '^[A-Z]{2,6}-[0-9]{4,}$'`),
		check('akun_keunggulan_maks_3', sql`cardinality(${t.keunggulan}) <= 3`),
		check('akun_arsip_tidak_terbit', sql`${t.diarsipkanPada} is null or not ${t.terbit}`),
		index('akun_terbit_status_idx').on(t.terbit, t.status),
		index('akun_game_idx').on(t.gameId)
	]
);

export const akunAtribut = pgTable(
	'akun_atribut',
	{
		akunId: uuid('akun_id')
			.notNull()
			.references(() => akun.id, { onDelete: 'cascade' }),
		atributId: uuid('atribut_id')
			.notNull()
			.references(() => gameAtribut.id, { onDelete: 'cascade' }),
		nilai: text('nilai').notNull()
	},
	(t) => [primaryKey({ columns: [t.akunId, t.atributId] })]
);

export const akunJenisLogin = pgTable(
	'akun_jenis_login',
	{
		akunId: uuid('akun_id')
			.notNull()
			.references(() => akun.id, { onDelete: 'cascade' }),
		jenisLoginId: uuid('jenis_login_id')
			.notNull()
			.references(() => gameJenisLogin.id, { onDelete: 'cascade' })
	},
	(t) => [primaryKey({ columns: [t.akunId, t.jenisLoginId] })]
);

// ---------- Foto ----------
export const foto = pgTable(
	'foto',
	{
		id: id(),
		akunId: uuid('akun_id')
			.notNull()
			.references(() => akun.id, { onDelete: 'cascade' }),
		/** Rahasia: tidak boleh masuk snapshot, log, atau route publik. */
		kunciAsli: text('kunci_asli').notNull().unique(),
		kunciPublik: text('kunci_publik').unique(),
		urutan: integer('urutan').notNull().default(0),
		sampul: boolean('sampul').notNull().default(false),
		areaBlur: jsonb('area_blur').$type<AreaBlur[]>().notNull().default([]),
		teksAlt: text('teks_alt').notNull().default(''),
		diperiksaPada: waktu('diperiksa_pada'),
		lebar: integer('lebar').notNull(),
		tinggi: integer('tinggi').notNull(),
		ukuranByte: integer('ukuran_byte').notNull(),
		/** Total keempat versi publik di KV. Kosong untuk foto yang diperiksa sebelum T-13. */
		ukuranPublikByte: integer('ukuran_publik_byte')
	},
	(t) => [
		index('foto_akun_urutan_idx').on(t.akunId, t.urutan),
		uniqueIndex('foto_satu_sampul_idx')
			.on(t.akunId)
			.where(sql`${t.sampul}`),
		check(
			'foto_diperiksa_punya_versi_publik',
			sql`${t.diperiksaPada} is null or ${t.kunciPublik} is not null`
		),
		check('foto_ukuran_sah', sql`${t.lebar} > 0 and ${t.tinggi} > 0 and ${t.ukuranByte} > 0`)
	]
);

// ---------- Penanda perubahan (satu baris) ----------
/**
 * Dinaikkan otomatis oleh trigger setiap kali data yang dilihat pembeli berubah, di transaksi yang
 * sama. Dibandingkan dengan catatan di D1 untuk tahu apakah snapshot masih tertinggal.
 */
export const versiData = pgTable(
	'versi_data',
	{
		id: integer('id').primaryKey().default(1),
		versi: integer('versi').notNull().default(1)
	},
	(t) => [check('versi_data_satu_baris', sql`${t.id} = 1`)]
);

// ---------- Pengaturan toko (selalu satu baris) ----------
export const pengaturan = pgTable(
	'pengaturan',
	{
		id: integer('id').primaryKey().default(1),
		nomorWa: text('nomor_wa'),
		jamBuka: text('jam_buka').notNull().default('07:00'),
		jamTutup: text('jam_tutup').notNull().default('22:00'),
		caraLangsung: text('cara_langsung').notNull().default(''),
		caraRekber: text('cara_rekber').notNull().default(''),
		garansi: text('garansi').notNull().default(''),
		privasi: text('privasi').notNull().default(''),
		// Versi Inggris boleh kosong; pembeli lalu melihat teks Indonesianya.
		caraLangsungEn: text('cara_langsung_en').notNull().default(''),
		caraRekberEn: text('cara_rekber_en').notNull().default(''),
		garansiEn: text('garansi_en').notNull().default(''),
		privasiEn: text('privasi_en').notNull().default('')
	},
	(t) => [
		check('pengaturan_satu_baris', sql`${t.id} = 1`),
		check('pengaturan_wa_sah', sql`${t.nomorWa} ~ '^628[0-9]{7,12}$'`),
		check(
			'pengaturan_jam_sah',
			sql`${t.jamBuka} ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' and ${t.jamTutup} ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'`
		)
	]
);
