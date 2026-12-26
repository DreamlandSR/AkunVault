import { count, sql } from 'drizzle-orm';
import { akun } from '../db/skema.ts';
import type { DbUmum } from '../db/tipe.ts';

/**
 * Berurutan menurut ketergantungannya. Tabel admin dan sesi sengaja tidak ikut: login dibuat ulang
 * dengan `npm run admin:buat`, sehingga berkas cadangan tidak memuat hash password.
 */
export const TABEL_CADANGAN = [
	'game',
	'game_rank',
	'game_atribut',
	'game_jenis_login',
	'akun',
	'akun_atribut',
	'akun_jenis_login',
	'foto',
	'pengaturan'
] as const;

type Baris = Record<string, unknown>;
export type Cadangan = {
	format: 1;
	dibuatPada: string;
	tabel: Record<(typeof TABEL_CADANGAN)[number], Baris[]>;
};
export type FotoCadangan = { kunci_asli: string; kunci_publik: string | null; ukuran_byte: number };

/** Satu perintah SQL, jadi semua tabel berasal dari saat yang sama. */
export async function ambilData(db: DbUmum, kini: Date): Promise<Cadangan> {
	const kolom = TABEL_CADANGAN.map(
		(t) =>
			sql`(select coalesce(json_agg(t), '[]') from ${sql.identifier(t)} t) as ${sql.identifier(t)}`
	);
	const hasil: unknown = await db.execute(sql`select ${sql.join(kolom, sql`, `)}`);
	const { rows } = hasil as { rows: Cadangan['tabel'][] };
	return { format: 1, dibuatPada: kini.toISOString(), tabel: rows[0] };
}

/**
 * Mengisi database yang belum punya akun. Game dan pengaturan bawaan dari `db:migrasi` diganti.
 * Semua berhasil atau tidak ada yang berubah.
 */
export async function pulihkanData(db: DbUmum, c: Cadangan): Promise<void> {
	if (c.format !== 1 || TABEL_CADANGAN.some((t) => !Array.isArray(c.tabel?.[t])))
		throw new Error('Berkas cadangan ini tidak lengkap atau formatnya tidak dikenali.');
	await db.transaction(async (tx) => {
		const [{ n }] = await tx.select({ n: count() }).from(akun);
		if (n > 0)
			throw new Error('Database tujuan sudah berisi akun. Pulihkan hanya ke database yang kosong.');
		await tx.execute(sql`delete from game`);
		await tx.execute(sql`delete from pengaturan`);
		for (const t of TABEL_CADANGAN) {
			const baris = c.tabel[t];
			if (!baris.length) continue;
			// Kolom yang belum ada saat dicadangkan memakai nilai bawaannya.
			const kolom = sql.join(
				Object.keys(baris[0]).map((k) => sql.identifier(k)),
				sql`, `
			);
			const nama = sql.identifier(t);
			await tx.execute(
				sql`insert into ${nama} (${kolom}) select ${kolom} from json_populate_recordset(null::${nama}, ${JSON.stringify(baris)}::text::json)`
			);
		}
	});
}
