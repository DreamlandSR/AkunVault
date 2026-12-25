import { globSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

/** Tiruan D1 untuk test, di atas SQLite sungguhan dengan semua migrasi terpasang. */
export function buatD1Uji(): Pick<D1Database, 'prepare' | 'batch'> {
	const sqlite = new DatabaseSync(':memory:');
	for (const berkas of globSync('./migrasi/d1/*.sql').sort())
		sqlite.exec(readFileSync(berkas, 'utf8'));
	const siap = (sql: string, nilai: (string | number)[] = []) => {
		// D1 mengikat parameter bernomor secara berurutan.
		const isi = Object.fromEntries(nilai.map((n, i) => [`?${i + 1}`, n]));
		return {
			bind: (...n: (string | number)[]) => siap(sql, n),
			first: () => Promise.resolve(sqlite.prepare(sql).get(isi) ?? null),
			all: () => Promise.resolve({ results: sqlite.prepare(sql).all(isi) }),
			run: () => Promise.resolve(sqlite.prepare(sql).run(isi))
		};
	};
	return {
		prepare: (sql: string) => siap(sql),
		batch: (daftar: { run: () => Promise<unknown> }[]) => Promise.all(daftar.map((p) => p.run()))
	} as unknown as Pick<D1Database, 'prepare' | 'batch'>;
}
